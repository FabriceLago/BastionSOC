import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  UPLOADS_DIR,
  db,
  logSecurityEvent,
  purgeExpiredTokens
} from './server/db.ts';
import type { DbSecurityEvent, DbSession, DbUser } from './server/db.ts';
import {
  MAX_UPLOAD_BYTES,
  MemoryRateLimiter,
  RESET_TOKEN_TTL_MS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  buildOtpAuthUri,
  buildSessionCookie,
  decryptSecret,
  encryptSecret,
  generateOpaqueToken,
  generateRecoveryCodes,
  generateTotpSecret,
  hashPassword,
  normalizeEmail,
  normalizeRecoveryCode,
  parseCookieHeader,
  resolveConfinedPath,
  sanitizeDisplayName,
  sanitizeServerProgress,
  sha256Hex,
  timingSafeStringEqual,
  validateEvidenceFile,
  validatePasswordStrength,
  verifyPassword,
  verifyTotpCode
} from './server/security.ts';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);
const SAFE_HOST_PATTERN = /^[a-z0-9.-]+(:\d{1,5})?$/i;

// Constant-time dummy scrypt hash used when an email is not found to prevent timing enumeration
const DUMMY_PASSWORD_HASH = hashPassword('Bastion#DummyTimingGuard2026!');

// Environment verification (never log actual secret values)
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const ENV_ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || '').trim();
const RAW_APP_URL = (process.env.APP_URL || '').trim();

let CONFIGURED_APP_ORIGIN: string | null = null;
let CONFIGURED_APP_HOST: string | null = null;
if (RAW_APP_URL && RAW_APP_URL !== 'MY_APP_URL') {
  try {
    const parsed = new URL(RAW_APP_URL);
    if (parsed.protocol === 'https:' || (!isProduction && parsed.protocol === 'http:')) {
      CONFIGURED_APP_ORIGIN = parsed.origin;
      CONFIGURED_APP_HOST = parsed.host;
    }
  } catch {
    // Ignore malformed APP_URL
  }
}

const EXTRA_ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter((o) => {
    if (!o) return false;
    try {
      const parsed = new URL(o);
      return parsed.protocol === 'https:' || (!isProduction && parsed.protocol === 'http:');
    } catch {
      return false;
    }
  })
  .map((o) => new URL(o).origin);

function extractValidatedHost(raw: string | string[] | undefined): string | null {
  if (!raw) return null;
  const first = (Array.isArray(raw) ? raw[0] : raw).split(',')[0].trim();
  if (!first || first.length > 255 || !SAFE_HOST_PATTERN.test(first)) {
    return null;
  }
  return first;
}

function buildAllowedOrigins(req: Request): Set<string> {
  const allowed = new Set<string>(EXTRA_ALLOWED_ORIGINS);
  if (CONFIGURED_APP_ORIGIN) {
    allowed.add(CONFIGURED_APP_ORIGIN);
  }
  // In production with an explicit APP_URL, only allow configured origins (do not trust dynamic forwarded headers)
  if (!isProduction || !CONFIGURED_APP_ORIGIN) {
    const host = extractValidatedHost(req.headers['x-forwarded-host']) || extractValidatedHost(req.headers.host);
    if (host) {
      allowed.add(`https://${host}`);
      if (!isProduction) {
        allowed.add(`http://${host}`);
      }
    }
  }
  if (!isProduction) {
    allowed.add(`http://localhost:${PORT}`);
    allowed.add(`http://127.0.0.1:${PORT}`);
  }
  return allowed;
}

function getClientIp(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return String(ip).slice(0, 64);
}

function isRequestHttps(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

interface AuthContext {
  user: DbUser;
  session: DbSession;
}

interface AuthedRequest extends Request {
  auth?: AuthContext;
}

const globalApiLimiter = new MemoryRateLimiter(60_000, 120); // 120 req/min/IP
const authStrictLimiter = new MemoryRateLimiter(15 * 60_000, 15); // 15 req/15min/IP
const uploadLimiter = new MemoryRateLimiter(15 * 60_000, 20); // 20 uploads/15min/IP

// Exposed sensitive path probes (evaluated on URL-decoded, normalized paths)
const EXPOSED_PATH_PATTERN =
  /^\/(\.env|\.git|\.gitignore|data(\/|$)|server(\/|$)|server\.ts|vite\.config\.ts|vercel\.json|metadata\.json|package\.json|package-lock\.json|bun\.lock|tsconfig\.json|node_modules(\/|$)|.*\.(db|db-wal|db-shm|sqlite|sqlite-wal|sqlite-shm|bak|sql|pem|key|log)$)/i;

function resolveSession(req: Request): AuthContext | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  const authHeader = req.headers.authorization;
  let rawToken: string | undefined;

  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    rawToken = authHeader.slice(7).trim();
  } else if (cookies[SESSION_COOKIE_NAME]) {
    rawToken = cookies[SESSION_COOKIE_NAME];
  }

  if (!rawToken || rawToken.length < 20 || rawToken.length > 256) return null;

  const tokenHash = sha256Hex(`${SESSION_SIGNING_KEY}:${rawToken}`);
  const row = db
    .prepare(
      `SELECT
         s.id AS s_id, s.user_id AS s_user_id, s.token_hash AS s_token_hash,
         s.csrf_token AS s_csrf_token, s.ip_address AS s_ip_address,
         s.user_agent AS s_user_agent, s.expires_at AS s_expires_at, s.created_at AS s_created_at,
         u.id AS u_id, u.email AS u_email, u.display_name AS u_display_name,
         u.password_hash AS u_password_hash, u.role AS u_role,
         u.totp_secret_enc AS u_totp_secret_enc, u.totp_enabled AS u_totp_enabled,
         u.totp_last_used_step AS u_totp_last_used_step,
         u.failed_login_attempts AS u_failed_login_attempts,
         u.locked_until AS u_locked_until, u.created_at AS u_created_at, u.updated_at AS u_updated_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, Date.now()) as Record<string, unknown> | undefined;

  if (!row) return null;

  return {
    session: {
      id: String(row.s_id),
      user_id: String(row.s_user_id),
      token_hash: String(row.s_token_hash),
      csrf_token: String(row.s_csrf_token),
      ip_address: String(row.s_ip_address),
      user_agent: String(row.s_user_agent),
      expires_at: Number(row.s_expires_at),
      created_at: String(row.s_created_at)
    },
    user: {
      id: String(row.u_id),
      email: String(row.u_email),
      display_name: String(row.u_display_name),
      password_hash: String(row.u_password_hash),
      role: row.u_role === 'admin' ? 'admin' : 'trainee',
      totp_secret_enc: row.u_totp_secret_enc ? String(row.u_totp_secret_enc) : null,
      totp_enabled: Number(row.u_totp_enabled || 0),
      totp_last_used_step: row.u_totp_last_used_step === null || row.u_totp_last_used_step === undefined ? null : Number(row.u_totp_last_used_step),
      failed_login_attempts: Number(row.u_failed_login_attempts || 0),
      locked_until: row.u_locked_until === null ? null : Number(row.u_locked_until),
      created_at: String(row.u_created_at),
      updated_at: String(row.u_updated_at)
    }
  };
}

function issueSession(req: Request, res: Response, user: DbUser): { csrfToken: string; sessionToken: string } {
  const rawToken = generateOpaqueToken(32);
  const csrfToken = generateOpaqueToken(24);
  const tokenHash = sha256Hex(`${SESSION_SIGNING_KEY}:${rawToken}`);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, csrf_token, ip_address, user_agent, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    user.id,
    tokenHash,
    csrfToken,
    getClientIp(req),
    String(req.headers['user-agent'] || 'unknown').slice(0, 200),
    expiresAt,
    new Date(now).toISOString()
  );

  res.setHeader(
    'Set-Cookie',
    buildSessionCookie(rawToken, isRequestHttps(req), Math.floor(SESSION_TTL_MS / 1000))
  );

  return { csrfToken, sessionToken: rawToken };
}

function hasAnyAdmin(): boolean {
  const row = db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'`).get() as { cnt: number };
  return Number(row?.cnt || 0) > 0;
}

function serializePublicUser(u: DbUser) {
  return {
    id: u.id,
    email: u.email,
    displayName: u.display_name,
    role: u.role,
    totpEnabled: Boolean(u.totp_enabled),
    createdAt: u.created_at
  };
}

function verifyUserSecondFactor(user: DbUser, submittedCode: string): { ok: boolean; method: 'totp' | 'recovery' | null } {
  const trimmed = submittedCode.trim();
  if (!trimmed || trimmed.length > 32) return { ok: false, method: null };

  if (user.totp_secret_enc) {
    const secret = decryptSecret(user.totp_secret_enc, SESSION_SIGNING_KEY);
    if (secret) {
      const check = verifyTotpCode(secret, trimmed, 1, Date.now(), user.totp_last_used_step);
      if (check.valid && check.step !== null) {
        // Persist last used 30s time step to block TOTP replay within the validity window
        db.prepare('UPDATE users SET totp_last_used_step = ?, updated_at = ? WHERE id = ?').run(
          check.step,
          new Date().toISOString(),
          user.id
        );
        return { ok: true, method: 'totp' };
      }
    }
  }

  // Fallback: single-use recovery code
  const normalized = normalizeRecoveryCode(trimmed);
  if (normalized.length === 8) {
    const unusedRows = db
      .prepare('SELECT id, code_hash FROM user_recovery_codes WHERE user_id = ? AND used_at IS NULL')
      .all(user.id) as Array<{ id: string; code_hash: string }>;

    for (const row of unusedRows) {
      if (verifyPassword(normalized, row.code_hash)) {
        db.prepare('UPDATE user_recovery_codes SET used_at = ? WHERE id = ?').run(
          new Date().toISOString(),
          row.id
        );
        return { ok: true, method: 'recovery' };
      }
    }
  }

  return { ok: false, method: null };
}

export async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // 1. Force HTTPS in production (protected against Host Header Injection & open redirects)
  app.use((req, res, next) => {
    if (isProduction && !isRequestHttps(req)) {
      const targetHost = CONFIGURED_APP_HOST || extractValidatedHost(req.headers.host);
      const isLocal = Boolean(targetHost && (targetHost.startsWith('localhost') || targetHost.startsWith('127.0.0.1')));
      if (!isLocal && targetHost) {
        const safePath = '/' + (req.originalUrl || '/').replace(/^\/+/, '');
        return res.redirect(301, `https://${targetHost}${safePath}`);
      }
    }
    return next();
  });

  // 2. Block exposed sensitive files, URL-encoded bypasses, null bytes & path traversal probes
  app.use((req, res, next) => {
    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      logSecurityEvent({
        eventType: 'MALFORMED_PATH_PROBE',
        severity: 'HIGH',
        ip: getClientIp(req),
        path: req.path,
        details: `Chemin encodé malformé bloqué (${req.method} ${req.path}).`
      });
      return res.status(400).json({ error: 'Chemin de requête invalide.' });
    }

    const normalizedPath = decodedPath.replace(/\\/g, '/').replace(/\/+/g, '/');
    const hasTraversalOrNull =
      normalizedPath.includes('\u0000') ||
      normalizedPath.split('/').includes('..') ||
      req.originalUrl.includes('%00');

    if (hasTraversalOrNull || EXPOSED_PATH_PATTERN.test(normalizedPath)) {
      logSecurityEvent({
        eventType: 'EXPOSED_FILE_PROBE',
        severity: 'HIGH',
        ip: getClientIp(req),
        path: normalizedPath.slice(0, 160),
        details: `Tentative d'accès bloquée sur un chemin sensible (${req.method} ${normalizedPath.slice(0, 120)}).`
      });
      return res.status(404).json({ error: 'Ressource introuvable.' });
    }
    return next();
  });

  // 3. Hardened Security Headers (CSP compatible with Vite dev and strict in prod, iframe-safe)
  app.use((req, res, next) => {
    const csp = isProduction
      ? "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"
      : "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; form-action 'self'";

    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    if (isRequestHttps(req) || isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    }
    next();
  });

  // 4. Strict CORS allowlist for /api/* (no wildcard with credentials)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const allowed = buildAllowedOrigins(req);
      if (!allowed.has(origin)) {
        logSecurityEvent({
          eventType: 'CORS_BLOCKED',
          severity: 'MEDIUM',
          ip: getClientIp(req),
          path: req.originalUrl,
          details: `Origine non autorisée bloquée : ${origin}`
        });
        return res.status(403).json({ error: 'Origine CORS non autorisée.' });
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  // 5. Global API Rate Limiting & Cache Prevention
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);
    const rate = globalApiLimiter.check(ip);
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      logSecurityEvent({
        eventType: 'RATE_LIMIT_EXCEEDED',
        severity: 'MEDIUM',
        ip,
        path: req.originalUrl,
        details: `Limite globale API dépassée (${rate.retryAfterSec}s de blocage).`
      });
      return res.status(429).json({
        error: `Trop de requêtes. Réessayez dans ${rate.retryAfterSec} seconde(s).`
      });
    }
    return next();
  });

  // Body size limit: 100kb default, 3.2mb strictly on /api/evidence/upload (for 2MB base64 payload)
  app.use('/api/evidence/upload', express.json({ limit: '3200kb' }));
  app.use('/api', express.json({ limit: '100kb' }));

  // 6. Attach session context (if present)
  app.use('/api', (req: AuthedRequest, _res, next) => {
    const auth = resolveSession(req);
    if (auth) {
      req.auth = auth;
    }
    next();
  });

  // 7. CSRF Protection on all mutating /api/* routes
  app.use('/api', (req: AuthedRequest, res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      return next();
    }
    const origin = req.headers.origin;
    if (origin) {
      const allowed = buildAllowedOrigins(req);
      if (!allowed.has(origin)) {
        logSecurityEvent({
          eventType: 'CSRF_ORIGIN_MISMATCH',
          severity: 'HIGH',
          ip: getClientIp(req),
          userId: req.auth?.user.id ?? null,
          path: req.originalUrl,
          details: `Origine CSRF invalide : ${origin}`
        });
        return res.status(403).json({ error: 'Vérification CSRF (Origin) refusée.' });
      }
    }

    const requestedWith = req.headers['x-requested-with'];
    if (requestedWith !== 'BastionSOC') {
      logSecurityEvent({
        eventType: 'CSRF_MISSING_HEADER',
        severity: 'HIGH',
        ip: getClientIp(req),
        userId: req.auth?.user.id ?? null,
        path: req.originalUrl,
        details: 'En-tête anti-CSRF X-Requested-With manquant ou invalide.'
      });
      return res.status(403).json({ error: 'En-tête anti-CSRF requis.' });
    }

    // For authenticated sessions, enforce per-session CSRF token match
    if (req.auth) {
      const headerToken = req.headers['x-csrf-token'];
      if (typeof headerToken !== 'string' || !timingSafeStringEqual(headerToken, req.auth.session.csrf_token)) {
        logSecurityEvent({
          eventType: 'CSRF_TOKEN_INVALID',
          severity: 'HIGH',
          ip: getClientIp(req),
          userId: req.auth.user.id,
          path: req.originalUrl,
          details: 'Jeton CSRF de session manquant ou incorrect.'
        });
        return res.status(403).json({ error: 'Jeton CSRF invalide. Rechargez votre session.' });
      }
    }

    return next();
  });

  const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return res.status(401).json({ error: 'Authentification requise.' });
    }
    return next();
  };

  const requireAdmin = (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      logSecurityEvent({
        eventType: 'ADMIN_UNAUTH_ACCESS',
        severity: 'HIGH',
        ip: getClientIp(req),
        path: req.originalUrl,
        details: 'Tentative d’accès anonyme sur une route administrateur verrouillée.'
      });
      return res.status(401).json({ error: 'Authentification administrateur requise.' });
    }
    if (req.auth.user.role !== 'admin') {
      logSecurityEvent({
        eventType: 'ADMIN_PRIV_ESCALATION_ATTEMPT',
        severity: 'CRITICAL',
        ip: getClientIp(req),
        userId: req.auth.user.id,
        path: req.originalUrl,
        details: `Utilisateur non-admin (${req.auth.user.email}) a tenté d'accéder à ${req.originalUrl}.`
      });
      return res.status(403).json({ error: 'Accès interdit : privilèges administrateur SOC requis.' });
    }
    return next();
  };

  const applyStrictAuthRateLimit = (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const rate = authStrictLimiter.check(ip);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      logSecurityEvent({
        eventType: 'AUTH_RATE_LIMIT',
        severity: 'HIGH',
        ip,
        path: req.originalUrl,
        details: `Tentatives d'authentification excessives bloquées (${rate.retryAfterSec}s).`
      });
      return res.status(429).json({
        error: `Trop de tentatives d'authentification. Réessayez dans ${rate.retryAfterSec}s.`
      });
    }
    return next();
  };

  // ==================== AUTH ROUTES ====================

  app.get('/api/health', (_req, res) => {
    if (isProduction) {
      return res.json({ status: 'ok' });
    }
    return res.json({
      status: 'ok',
      mode: 'development',
      httpsEnforcedInProd: true
    });
  });

  app.get('/api/auth/me', (req: AuthedRequest, res) => {
    purgeExpiredTokens();
    if (!req.auth) {
      // Do not leak admin bootstrap/config state to unauthenticated callers
      return res.json({
        authenticated: false,
        user: null,
        csrfToken: null,
        adminClaimed: false,
        envAdminPasscodeConfigured: false
      });
    }
    return res.json({
      authenticated: true,
      user: serializePublicUser(req.auth.user),
      csrfToken: req.auth.session.csrf_token,
      adminClaimed: hasAnyAdmin(),
      envAdminPasscodeConfigured: ENV_ADMIN_PASSCODE.length > 0
    });
  });

  app.post('/api/auth/register', applyStrictAuthRateLimit, (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const displayName = sanitizeDisplayName(req.body?.displayName);
    const pwdCheck = validatePasswordStrength(req.body?.password);

    if (!email) {
      return res.status(400).json({ error: 'Adresse email invalide.' });
    }
    if (!displayName) {
      return res.status(400).json({ error: 'Nom d’analyste invalide (2 à 60 caractères sans balises).' });
    }
    if (!pwdCheck.ok) {
      return res.status(400).json({ error: pwdCheck.error });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
    if (existing) {
      return res.status(409).json({ error: 'Un compte existe déjà avec cette adresse email.' });
    }

    const nowIso = new Date().toISOString();
    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(pwdCheck.value);

    // Self-registration ALWAYS assigns least-privilege role 'trainee'
    db.prepare(
      `INSERT INTO users (id, email, display_name, password_hash, role, failed_login_attempts, locked_until, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'trainee', 0, NULL, ?, ?)`
    ).run(userId, email, displayName, passwordHash, nowIso, nowIso);

    const newUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as unknown as DbUser;
    const { csrfToken, sessionToken } = issueSession(req, res, newUser);

    logSecurityEvent({
      eventType: 'USER_REGISTERED',
      severity: 'INFO',
      ip: getClientIp(req),
      userId,
      path: req.originalUrl,
      details: `Nouveau compte stagiaire créé (${email}).`
    });

    return res.status(201).json({
      authenticated: true,
      user: serializePublicUser(newUser),
      csrfToken,
      sessionToken,
      adminClaimed: hasAnyAdmin(),
      envAdminPasscodeConfigured: ENV_ADMIN_PASSCODE.length > 0
    });
  });

  app.post('/api/auth/login', applyStrictAuthRateLimit, (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password || password.length > 128) {
      return res.status(400).json({ error: 'Identifiants invalides.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as unknown as DbUser | undefined;
    if (!user) {
      // Run constant-work scrypt verification against dummy hash to prevent timing-based email enumeration
      verifyPassword(password, DUMMY_PASSWORD_HASH);
      logSecurityEvent({
        eventType: 'LOGIN_FAILED',
        severity: 'MEDIUM',
        ip: getClientIp(req),
        path: req.originalUrl,
        details: `Échec de connexion sur compte inexistant (${email}).`
      });
      return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }

    const now = Date.now();
    if (user.locked_until && user.locked_until > now) {
      const waitMin = Math.max(1, Math.ceil((user.locked_until - now) / 60_000));
      logSecurityEvent({
        eventType: 'LOGIN_LOCKED_ACCOUNT',
        severity: 'HIGH',
        ip: getClientIp(req),
        userId: user.id,
        path: req.originalUrl,
        details: `Tentative sur compte temporairement verrouillé (${email}).`
      });
      return res.status(423).json({
        error: `Compte temporairement verrouillé suite à plusieurs échecs. Réessayez dans ${waitMin} minute(s).`
      });
    }

    const valid = verifyPassword(password, user.password_hash);
    if (!valid) {
      const nextFails = (user.failed_login_attempts || 0) + 1;
      const shouldLock = nextFails >= 5;
      const lockedUntil = shouldLock ? now + 15 * 60_000 : null;

      db.prepare('UPDATE users SET failed_login_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?').run(
        nextFails,
        lockedUntil,
        new Date(now).toISOString(),
        user.id
      );

      logSecurityEvent({
        eventType: shouldLock ? 'ACCOUNT_LOCKED_BRUTEFORCE' : 'LOGIN_FAILED',
        severity: shouldLock ? 'HIGH' : 'MEDIUM',
        ip: getClientIp(req),
        userId: user.id,
        path: req.originalUrl,
        details: shouldLock
          ? `Compte ${email} verrouillé 15 min après ${nextFails} échecs consécutifs.`
          : `Mot de passe invalide pour ${email} (tentative ${nextFails}/5).`
      });

      return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }

    // Enforce 2FA TOTP or recovery code when enabled on the account
    if (user.totp_enabled === 1 && user.totp_secret_enc) {
      const totpCode = typeof req.body?.totpCode === 'string' ? req.body.totpCode.trim() : '';
      if (!totpCode) {
        return res.json({
          authenticated: false,
          requiresTwoFactor: true,
          message: 'Double facteur actif : saisissez votre code TOTP à 6 chiffres ou un code de secours.'
        });
      }

      const secondFactor = verifyUserSecondFactor(user, totpCode);
      if (!secondFactor.ok) {
        const nextFails = (user.failed_login_attempts || 0) + 1;
        const shouldLock = nextFails >= 5;
        const lockedUntil = shouldLock ? now + 15 * 60_000 : null;
        db.prepare('UPDATE users SET failed_login_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?').run(
          nextFails,
          lockedUntil,
          new Date(now).toISOString(),
          user.id
        );
        logSecurityEvent({
          eventType: 'LOGIN_2FA_FAILED',
          severity: 'HIGH',
          ip: getClientIp(req),
          userId: user.id,
          path: req.originalUrl,
          details: `Code 2FA/secours invalide pour ${email} (tentative ${nextFails}/5).`
        });
        return res.status(401).json({ error: 'Code 2FA ou code de secours invalide.' });
      }
    }

    // Reset failed counters on successful auth
    db.prepare('UPDATE users SET failed_login_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?').run(
      new Date(now).toISOString(),
      user.id
    );

    const { csrfToken, sessionToken } = issueSession(req, res, user);

    logSecurityEvent({
      eventType: 'LOGIN_SUCCESS',
      severity: 'INFO',
      ip: getClientIp(req),
      userId: user.id,
      path: req.originalUrl,
      details: `Connexion réussie (${email}, rôle=${user.role}, 2FA=${user.totp_enabled ? 'ON' : 'OFF'}).`
    });

    return res.json({
      authenticated: true,
      user: serializePublicUser(user),
      csrfToken,
      sessionToken,
      adminClaimed: hasAnyAdmin(),
      envAdminPasscodeConfigured: ENV_ADMIN_PASSCODE.length > 0
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.auth) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(req.auth.session.id);
    }
    res.setHeader('Set-Cookie', buildSessionCookie('', isRequestHttps(req), 0));
    return res.json({ ok: true });
  });

  // ==================== 2FA TOTP & RECOVERY CODES ====================

  app.post('/api/auth/2fa/setup', requireAuth, (req: AuthedRequest, res) => {
    const user = req.auth!.user;
    if (user.totp_enabled === 1) {
      return res.status(400).json({ error: 'Le double facteur (2FA) est déjà activé sur ce compte.' });
    }

    const secret = generateTotpSecret();
    const encrypted = encryptSecret(secret, SESSION_SIGNING_KEY);
    db.prepare('UPDATE users SET totp_secret_enc = ?, updated_at = ? WHERE id = ?').run(
      encrypted,
      new Date().toISOString(),
      user.id
    );

    return res.json({
      secret,
      otpauthUri: buildOtpAuthUri('BastionSOC', user.email, secret),
      issuer: 'BastionSOC',
      account: user.email
    });
  });

  app.post('/api/auth/2fa/enable', requireAuth, applyStrictAuthRateLimit, (req: AuthedRequest, res) => {
    const user = req.auth!.user;
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (user.totp_enabled === 1) {
      return res.status(400).json({ error: 'Le double facteur (2FA) est déjà activé.' });
    }
    if (!user.totp_secret_enc) {
      return res.status(400).json({ error: 'Initialisez d’abord la clé 2FA avant de valider le code.' });
    }

    const secret = decryptSecret(user.totp_secret_enc, SESSION_SIGNING_KEY);
    const totpCheck = secret ? verifyTotpCode(secret, code, 1, Date.now(), user.totp_last_used_step) : { valid: false, step: null };
    if (!totpCheck.valid || totpCheck.step === null) {
      logSecurityEvent({
        eventType: 'TWO_FACTOR_ENABLE_FAILED',
        severity: 'MEDIUM',
        ip: getClientIp(req),
        userId: user.id,
        path: req.originalUrl,
        details: `Code TOTP invalide lors de l’activation 2FA (${user.email}).`
      });
      return res.status(400).json({ error: 'Code TOTP à 6 chiffres invalide. Vérifiez l’heure de votre appareil.' });
    }

    const nowIso = new Date().toISOString();
    const recoveryCodes = generateRecoveryCodes(8);

    db.prepare('UPDATE users SET totp_enabled = 1, totp_last_used_step = ?, updated_at = ? WHERE id = ?').run(
      totpCheck.step,
      nowIso,
      user.id
    );
    db.prepare('DELETE FROM user_recovery_codes WHERE user_id = ?').run(user.id);

    const insertCode = db.prepare(
      `INSERT INTO user_recovery_codes (id, user_id, code_hash, used_at, created_at)
       VALUES (?, ?, ?, NULL, ?)`
    );
    for (const rc of recoveryCodes) {
      insertCode.run(crypto.randomUUID(), user.id, hashPassword(normalizeRecoveryCode(rc)), nowIso);
    }

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as DbUser;

    logSecurityEvent({
      eventType: 'TWO_FACTOR_ENABLED',
      severity: 'INFO',
      ip: getClientIp(req),
      userId: user.id,
      path: req.originalUrl,
      details: `Double facteur TOTP activé avec 8 codes de secours hachés (${user.email}).`
    });

    return res.json({
      ok: true,
      user: serializePublicUser(updated),
      recoveryCodes
    });
  });

  app.post('/api/auth/2fa/disable', requireAuth, applyStrictAuthRateLimit, (req: AuthedRequest, res) => {
    const user = req.auth!.user;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (user.totp_enabled !== 1) {
      return res.status(400).json({ error: 'Le double facteur n’est pas activé sur ce compte.' });
    }
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Mot de passe actuel incorrect.' });
    }
    const secondFactor = verifyUserSecondFactor(user, code);
    if (!secondFactor.ok) {
      return res.status(401).json({ error: 'Code TOTP ou code de secours invalide.' });
    }

    const nowIso = new Date().toISOString();
    db.prepare('UPDATE users SET totp_enabled = 0, totp_secret_enc = NULL, updated_at = ? WHERE id = ?').run(
      nowIso,
      user.id
    );
    db.prepare('DELETE FROM user_recovery_codes WHERE user_id = ?').run(user.id);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as DbUser;

    logSecurityEvent({
      eventType: 'TWO_FACTOR_DISABLED',
      severity: 'MEDIUM',
      ip: getClientIp(req),
      userId: user.id,
      path: req.originalUrl,
      details: `Double facteur TOTP désactivé par l’utilisateur (${user.email}).`
    });

    return res.json({
      ok: true,
      user: serializePublicUser(updated)
    });
  });

  // ==================== ACTIVE SESSION MANAGEMENT ====================

  app.get('/api/auth/sessions', requireAuth, (req: AuthedRequest, res) => {
    purgeExpiredTokens();
    const rows = db
      .prepare(
        `SELECT id, ip_address, user_agent, expires_at, created_at
         FROM sessions
         WHERE user_id = ? AND expires_at > ?
         ORDER BY created_at DESC`
      )
      .all(req.auth!.user.id, Date.now()) as Array<{
      id: string;
      ip_address: string;
      user_agent: string;
      expires_at: number;
      created_at: string;
    }>;

    const currentSessionId = req.auth!.session.id;
    return res.json({
      sessions: rows.map((s) => ({
        id: s.id,
        ipAddress: s.ip_address,
        userAgent: s.user_agent,
        createdAt: s.created_at,
        expiresAt: new Date(s.expires_at).toISOString(),
        isCurrent: s.id === currentSessionId
      }))
    });
  });

  app.delete('/api/auth/sessions/:sessionId', requireAuth, (req: AuthedRequest, res) => {
    const sessionId = typeof req.params.sessionId === 'string' ? req.params.sessionId.trim() : '';
    if (!sessionId || sessionId.length > 64) {
      return res.status(400).json({ error: 'Identifiant de session invalide.' });
    }

    // Strict ownership enforcement (prevents revoking another user's session)
    const result = db
      .prepare('DELETE FROM sessions WHERE id = ? AND user_id = ?')
      .run(sessionId, req.auth!.user.id);

    if (Number(result.changes || 0) === 0) {
      return res.status(404).json({ error: 'Session introuvable ou déjà expirée.' });
    }

    const revokedCurrent = sessionId === req.auth!.session.id;
    if (revokedCurrent) {
      res.setHeader('Set-Cookie', buildSessionCookie('', isRequestHttps(req), 0));
    }

    logSecurityEvent({
      eventType: 'SESSION_REVOKED',
      severity: 'INFO',
      ip: getClientIp(req),
      userId: req.auth!.user.id,
      path: req.originalUrl,
      details: `Session ${sessionId.slice(0, 8)}… révoquée (${revokedCurrent ? 'session courante' : 'à distance'}).`
    });

    return res.json({ ok: true, revokedCurrent });
  });

  app.post('/api/auth/sessions/revoke-others', requireAuth, (req: AuthedRequest, res) => {
    const result = db
      .prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?')
      .run(req.auth!.user.id, req.auth!.session.id);

    const revokedCount = Number(result.changes || 0);
    logSecurityEvent({
      eventType: 'OTHER_SESSIONS_REVOKED',
      severity: 'MEDIUM',
      ip: getClientIp(req),
      userId: req.auth!.user.id,
      path: req.originalUrl,
      details: `${revokedCount} autre(s) session(s) active(s) révoquée(s) à distance.`
    });

    return res.json({ ok: true, revokedCount });
  });

  // Expiring single-use password reset token (15 minutes TTL)
  app.post('/api/auth/request-reset', applyStrictAuthRateLimit, (req, res) => {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      return res.status(400).json({ error: 'Adresse email invalide.' });
    }

    const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(email) as
      | { id: string; email: string }
      | undefined;

    let previewToken: string | undefined;

    if (user) {
      // Invalidate any prior unused reset tokens for this user
      db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(user.id);

      const rawToken = generateOpaqueToken(32);
      const tokenHash = sha256Hex(rawToken);
      const now = Date.now();
      const expiresAt = now + RESET_TOKEN_TTL_MS;

      db.prepare(
        `INSERT INTO password_resets (id, user_id, token_hash, expires_at, used_at, created_at)
         VALUES (?, ?, ?, ?, NULL, ?)`
      ).run(crypto.randomUUID(), user.id, tokenHash, expiresAt, new Date(now).toISOString());

      logSecurityEvent({
        eventType: 'PASSWORD_RESET_REQUESTED',
        severity: 'MEDIUM',
        ip: getClientIp(req),
        userId: user.id,
        path: req.originalUrl,
        details: `Lien de réinitialisation généré (validité stricte 15 min) pour ${email}.`
      });

      // Only expose preview token in non-production preview mode when no SMTP relay is configured
      if (!isProduction && !process.env.SMTP_HOST) {
        previewToken = rawToken;
      }
    }

    return res.json({
      message:
        'Si un compte correspond à cette adresse, un lien de réinitialisation à usage unique (valide 15 minutes) a été généré.',
      expiresInMinutes: 15,
      ...(previewToken ? { previewResetToken: previewToken } : {})
    });
  });

  app.post('/api/auth/reset-password', applyStrictAuthRateLimit, (req, res) => {
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const pwdCheck = validatePasswordStrength(req.body?.newPassword);

    if (!rawToken || rawToken.length < 20 || rawToken.length > 256) {
      return res.status(400).json({ error: 'Jeton de réinitialisation invalide ou expiré.' });
    }
    if (!pwdCheck.ok) {
      return res.status(400).json({ error: pwdCheck.error });
    }

    const tokenHash = sha256Hex(rawToken);
    const now = Date.now();
    const record = db
      .prepare(
        `SELECT id, user_id, expires_at, used_at
         FROM password_resets
         WHERE token_hash = ?`
      )
      .get(tokenHash) as { id: string; user_id: string; expires_at: number; used_at: string | null } | undefined;

    if (!record || record.used_at !== null || record.expires_at <= now) {
      logSecurityEvent({
        eventType: 'PASSWORD_RESET_INVALID_TOKEN',
        severity: 'HIGH',
        ip: getClientIp(req),
        path: req.originalUrl,
        details: 'Tentative de réinitialisation avec un jeton invalide, déjà utilisé ou expiré.'
      });
      return res.status(400).json({ error: 'Lien de réinitialisation invalide, déjà utilisé ou expiré.' });
    }

    const nowIso = new Date(now).toISOString();
    const newHash = hashPassword(pwdCheck.value);

    // Update password, mark reset token used, and revoke ALL active sessions for security
    db.prepare('UPDATE users SET password_hash = ?, failed_login_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?').run(
      newHash,
      nowIso,
      record.user_id
    );
    db.prepare('UPDATE password_resets SET used_at = ? WHERE id = ?').run(nowIso, record.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(record.user_id);

    logSecurityEvent({
      eventType: 'PASSWORD_RESET_COMPLETED',
      severity: 'MEDIUM',
      ip: getClientIp(req),
      userId: record.user_id,
      path: req.originalUrl,
      details: 'Mot de passe réinitialisé avec succès et toutes les sessions précédentes révoquées.'
    });

    res.setHeader('Set-Cookie', buildSessionCookie('', isRequestHttps(req), 0));
    return res.json({
      ok: true,
      message: 'Mot de passe mis à jour et toutes vos sessions actives révoquées. Connectez-vous avec le nouveau mot de passe.'
    });
  });

  // ==================== USER PROGRESS SYNC (PARAMETERIZED SQL) ====================

  app.get('/api/progress', requireAuth, (req: AuthedRequest, res) => {
    const row = db
      .prepare('SELECT progress_json, updated_at FROM user_progress WHERE user_id = ?')
      .get(req.auth!.user.id) as { progress_json: string; updated_at: string } | undefined;

    if (!row) {
      return res.json({ progress: null, updatedAt: null });
    }
    try {
      return res.json({ progress: JSON.parse(row.progress_json), updatedAt: row.updated_at });
    } catch {
      return res.json({ progress: null, updatedAt: null });
    }
  });

  app.put('/api/progress', requireAuth, (req: AuthedRequest, res) => {
    const checked = sanitizeServerProgress(req.body?.progress);
    if (!checked.ok) {
      logSecurityEvent({
        eventType: 'PROGRESS_VALIDATION_REJECTED',
        severity: 'MEDIUM',
        ip: getClientIp(req),
        userId: req.auth!.user.id,
        path: req.originalUrl,
        details: `Payload de progression rejeté : ${checked.error}`
      });
      return res.status(400).json({ error: checked.error });
    }

    const serialized = JSON.stringify(checked.data);
    if (serialized.length > 80_000) {
      return res.status(413).json({ error: 'Charge utile de progression trop volumineuse.' });
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      `INSERT INTO user_progress (user_id, progress_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET progress_json = excluded.progress_json, updated_at = excluded.updated_at`
    ).run(req.auth!.user.id, serialized, nowIso);

    return res.json({ ok: true, updatedAt: nowIso });
  });

  // ==================== SECURE EVIDENCE FILE UPLOAD ====================

  app.get('/api/evidence', requireAuth, (req: AuthedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT id, module_id, original_name, mime_type, size_bytes, sha256, created_at
         FROM evidence_uploads
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 50`
      )
      .all(req.auth!.user.id);
    return res.json({ uploads: rows });
  });

  app.post('/api/evidence/upload', requireAuth, (req: AuthedRequest, res) => {
    const ip = getClientIp(req);
    const rate = uploadLimiter.check(`${ip}:${req.auth!.user.id}`);
    if (!rate.allowed) {
      return res.status(429).json({ error: `Limite d’envoi atteinte. Réessayez dans ${rate.retryAfterSec}s.` });
    }

    const filename = typeof req.body?.filename === 'string' ? req.body.filename : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const contentBase64 = typeof req.body?.contentBase64 === 'string' ? req.body.contentBase64.trim() : '';
    const moduleId =
      typeof req.body?.moduleId === 'string' && /^[a-z0-9-]{2,40}$/.test(req.body.moduleId)
        ? req.body.moduleId
        : 'general';

    if (!filename || !mimeType || !contentBase64) {
      return res.status(400).json({ error: 'Fichier, type MIME et contenu requis.' });
    }

    // Approximate decoded size check before allocating large buffers
    if (contentBase64.length > Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 16) {
      logSecurityEvent({
        eventType: 'UPLOAD_OVERSIZED_BLOCKED',
        severity: 'MEDIUM',
        ip,
        userId: req.auth!.user.id,
        path: req.originalUrl,
        details: `Tentative d'envoi de fichier dépassant 2 Mo (${filename}).`
      });
      return res.status(413).json({ error: 'Fichier trop volumineux (limite stricte : 2 Mo).' });
    }

    let buffer: Buffer;
    try {
      buffer = Buffer.from(contentBase64, 'base64');
    } catch {
      return res.status(400).json({ error: 'Encodage Base64 invalide.' });
    }

    const check = validateEvidenceFile({ filename, mimeType, buffer });
    if (!check.ok) {
      if (check.suspicious) {
        logSecurityEvent({
          eventType: 'UPLOAD_MALICIOUS_OR_SPOOFED',
          severity: 'HIGH',
          ip,
          userId: req.auth!.user.id,
          path: req.originalUrl,
          details: `Fichier bloqué (${filename}, ${mimeType}) : ${check.reason}`
        });
      }
      return res.status(400).json({ error: check.reason });
    }

    const uploadId = crypto.randomUUID();
    const storedName = `${uploadId}${check.ext}`;
    const confinedPath = resolveConfinedPath(UPLOADS_DIR, storedName);
    if (!confinedPath) {
      return res.status(400).json({ error: 'Chemin de stockage invalide.' });
    }

    fs.writeFileSync(confinedPath, buffer, { mode: 0o600 });

    const createdAt = new Date().toISOString();
    db.prepare(
      `INSERT INTO evidence_uploads (id, user_id, module_id, original_name, stored_name, mime_type, size_bytes, sha256, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      uploadId,
      req.auth!.user.id,
      moduleId,
      check.safeOriginalName,
      storedName,
      mimeType,
      buffer.length,
      check.sha256,
      createdAt
    );

    logSecurityEvent({
      eventType: 'EVIDENCE_UPLOADED',
      severity: 'INFO',
      ip,
      userId: req.auth!.user.id,
      path: req.originalUrl,
      details: `Preuve SOC déposée : ${check.safeOriginalName} (${buffer.length} octets, sha256=${check.sha256.slice(0, 12)}...).`
    });

    return res.status(201).json({
      upload: {
        id: uploadId,
        module_id: moduleId,
        original_name: check.safeOriginalName,
        mime_type: mimeType,
        size_bytes: buffer.length,
        sha256: check.sha256,
        created_at: createdAt
      }
    });
  });

  // ==================== LOCKED ADMIN ROUTES ====================

  // First-run admin claim OR ADMIN_PASSCODE verification
  app.post('/api/admin/claim', requireAuth, applyStrictAuthRateLimit, (req: AuthedRequest, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const ip = getClientIp(req);
    const user = req.auth!.user;

    if (user.role === 'admin') {
      return res.json({ ok: true, user: serializePublicUser(user) });
    }

    // Priority 1: Configured server environment secret ADMIN_PASSCODE always takes precedence
    if (ENV_ADMIN_PASSCODE.length > 0) {
      if (!passcode || !timingSafeStringEqual(passcode, ENV_ADMIN_PASSCODE)) {
        logSecurityEvent({
          eventType: 'ADMIN_CLAIM_FAILED',
          severity: 'CRITICAL',
          ip,
          userId: user.id,
          path: req.originalUrl,
          details: `Code administrateur invalide fourni par ${user.email}.`
        });
        return res.status(403).json({ error: 'Code administrateur invalide.' });
      }
    } else {
      // Priority 2: First-run bootstrap when ADMIN_PASSCODE is unset
      const storedSetting = db
        .prepare("SELECT value FROM app_settings WHERE key = 'admin_passcode_hash'")
        .get() as { value: string } | undefined;

      if (!hasAnyAdmin() && !storedSetting) {
        const strength = validatePasswordStrength(passcode);
        if (!strength.ok) {
          return res.status(400).json({
            error: `Initialisation Admin : ${strength.error}`
          });
        }
        const hashed = hashPassword(strength.value);
        db.prepare(
          `INSERT INTO app_settings (key, value, updated_at)
           VALUES ('admin_passcode_hash', ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
        ).run(hashed, new Date().toISOString());
      } else {
        // Admin already claimed: verify against stored scrypt hash
        if (!storedSetting || !passcode || !verifyPassword(passcode, storedSetting.value)) {
          logSecurityEvent({
            eventType: 'ADMIN_CLAIM_FAILED',
            severity: 'CRITICAL',
            ip,
            userId: user.id,
            path: req.originalUrl,
            details: `Tentative d'élévation admin refusée pour ${user.email}.`
          });
          return res.status(403).json({ error: 'Code administrateur invalide ou rôle déjà revendiqué.' });
        }
      }
    }

    db.prepare("UPDATE users SET role = 'admin', updated_at = ? WHERE id = ?").run(
      new Date().toISOString(),
      user.id
    );
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as DbUser;

    // Rotate session & CSRF tokens across privilege escalation boundary (prevent session fixation)
    db.prepare('DELETE FROM sessions WHERE id = ?').run(req.auth!.session.id);
    const rotated = issueSession(req, res, updated);

    logSecurityEvent({
      eventType: 'ADMIN_ROLE_GRANTED',
      severity: 'MEDIUM',
      ip,
      userId: user.id,
      path: req.originalUrl,
      details: `Rôle administrateur accordé après vérification à ${user.email} (session régénérée).`
    });

    return res.json({
      ok: true,
      user: serializePublicUser(updated),
      csrfToken: rotated.csrfToken,
      sessionToken: rotated.sessionToken
    });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    purgeExpiredTokens();
    const userCount = (db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number }).cnt;
    const activeSessions = (
      db.prepare('SELECT COUNT(*) AS cnt FROM sessions WHERE expires_at > ?').get(Date.now()) as { cnt: number }
    ).cnt;
    const uploadCount = (db.prepare('SELECT COUNT(*) AS cnt FROM evidence_uploads').get() as { cnt: number }).cnt;
    const highAlerts = (
      db
        .prepare("SELECT COUNT(*) AS cnt FROM security_events WHERE severity IN ('HIGH', 'CRITICAL')")
        .get() as { cnt: number }
    ).cnt;

    return res.json({
      metrics: {
        userCount,
        activeSessions,
        uploadCount,
        highAlerts
      },
      environmentChecks: {
        productionMode: isProduction,
        httpsEnforcedInProd: true,
        sessionSecretFromEnv: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32),
        adminPasscodeFromEnv: ENV_ADMIN_PASSCODE.length > 0,
        appUrlConfigured: Boolean(CONFIGURED_APP_ORIGIN),
        corsRestricted: true,
        parameterizedSql: true,
        csrfProtected: true,
        rateLimitingActive: true
      }
    });
  });

  app.get('/api/admin/security-events', requireAdmin, (_req, res) => {
    const events = db
      .prepare(
        `SELECT id, event_type, severity, ip_address, user_id, path, details, created_at
         FROM security_events
         ORDER BY id DESC
         LIMIT 50`
      )
      .all() as unknown as DbSecurityEvent[];

    return res.json({ events });
  });

  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const users = db
      .prepare(
        `SELECT id, email, display_name, role, failed_login_attempts, locked_until, created_at
         FROM users
         ORDER BY created_at DESC
         LIMIT 100`
      )
      .all();

    return res.json({ users });
  });

  // Catch-all for unknown /api/* routes (never expose stack traces)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Point de terminaison API introuvable.' });
  });

  // Mount Vite middleware in dev OR serve built static assets in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(rootDir, 'dist');
    app.use(
      express.static(distDir, {
        dotfiles: 'ignore',
        index: false,
        maxAge: '1y',
        immutable: true
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global error handler — never leak internal stack traces or debug details
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;

    if (status === 413) {
      return res.status(413).json({ error: 'Requête trop volumineuse.' });
    }
    if (status === 400) {
      return res.status(400).json({ error: 'Corps de requête JSON invalide.' });
    }

    logSecurityEvent({
      eventType: 'SERVER_ERROR',
      severity: 'MEDIUM',
      ip: getClientIp(req),
      path: req.originalUrl,
      details: 'Erreur serveur interceptée par le gestionnaire global.'
    });

    if (!isProduction) {
      console.error('[BastionSOC Server Error]', err);
    }

    return res.status(500).json({ error: 'Une erreur interne sécurisée est survenue.' });
  });

  return app;
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  createServer()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Bastion SOC server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
      });
    })
    .catch((err) => {
      console.error('Failed to start Bastion SOC server:', err);
      process.exit(1);
    });
}

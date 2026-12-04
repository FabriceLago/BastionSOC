import crypto from 'node:crypto';
import path from 'node:path';

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export const SESSION_COOKIE_NAME = 'bastion_session';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_UPLOAD_EXTENSIONS = new Set(['.txt', '.log', '.json', '.png', '.jpg', '.jpeg']);
export const ALLOWED_UPLOAD_MIMES = new Set([
  'text/plain',
  'application/json',
  'image/png',
  'image/jpeg'
]);
export const EXTENSION_TO_MIMES: Record<string, Set<string>> = {
  '.txt': new Set(['text/plain']),
  '.log': new Set(['text/plain']),
  '.json': new Set(['application/json', 'text/plain']),
  '.png': new Set(['image/png']),
  '.jpg': new Set(['image/jpeg']),
  '.jpeg': new Set(['image/jpeg'])
};

/**
 * Hash a password with Node's native scrypt + 16-byte random salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/**
 * Constant-time password verification against a stored scrypt hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = crypto.scryptSync(password, salt, expected.length, SCRYPT_PARAMS);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function sha256Hex(value: string | Buffer): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 160) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

export function sanitizeDisplayName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim();
  if (cleaned.length < 2 || cleaned.length > 60) return null;
  return cleaned;
}

export function validatePasswordStrength(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Mot de passe manquant.' };
  }
  if (raw.length < 10 || raw.length > 128) {
    return { ok: false, error: 'Le mot de passe doit contenir entre 10 et 128 caractères.' };
  }
  if (!/[a-z]/.test(raw) || !/[A-Z]/.test(raw) || !/[0-9]/.test(raw) || !/[^A-Za-z0-9]/.test(raw)) {
    return {
      ok: false,
      error: 'Le mot de passe doit inclure au moins 1 majuscule, 1 minuscule, 1 chiffre et 1 caractère spécial.'
    };
  }
  return { ok: true, value: raw };
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = Object.create(null);
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key && key !== '__proto__' && key !== 'constructor' && key !== 'prototype') {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

/**
 * Build a secure Set-Cookie header value.
 * Uses HttpOnly; Secure; SameSite=None; Partitioned when served over HTTPS
 * (required for modern cross-site iframe previews and production TLS).
 */
export function buildSessionCookie(token: string, isHttps: boolean, maxAgeSeconds: number): string {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`
  ];
  if (isHttps) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  return attrs.join('; ');
}

/**
 * Validate uploaded evidence file extension, MIME type, size, and magic-byte signature.
 */
export function validateEvidenceFile(params: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): { ok: true; safeOriginalName: string; ext: string; sha256: string } | { ok: false; reason: string; suspicious: boolean } {
  if (params.buffer.length === 0) {
    return { ok: false, reason: 'Fichier vide refusé.', suspicious: false };
  }
  if (params.buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, reason: 'Fichier trop volumineux (limite stricte : 2 Mo).', suspicious: true };
  }

  const baseName = path.basename(params.filename).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
  const ext = path.extname(baseName).toLowerCase();

  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      reason: `Extension non autorisée (${ext || 'aucune'}). Formats autorisés : .txt, .log, .json, .png, .jpg.`,
      suspicious: true
    };
  }

  if (!ALLOWED_UPLOAD_MIMES.has(params.mimeType)) {
    return {
      ok: false,
      reason: `Type MIME non autorisé (${params.mimeType}).`,
      suspicious: true
    };
  }

  const allowedMimesForExt = EXTENSION_TO_MIMES[ext];
  if (!allowedMimesForExt || !allowedMimesForExt.has(params.mimeType)) {
    return {
      ok: false,
      reason: `Incohérence entre l'extension (${ext}) et le type MIME (${params.mimeType}).`,
      suspicious: true
    };
  }

  // Block executable / archive / script signatures (MZ PE, ELF, ZIP, Mach-O, shebang)
  const head4 = params.buffer.subarray(0, 4);
  const isMachO =
    (head4[0] === 0xca && head4[1] === 0xfe && head4[2] === 0xba && head4[3] === 0xbe) ||
    (head4[0] === 0xfe && head4[1] === 0xed && head4[2] === 0xfa && (head4[3] === 0xce || head4[3] === 0xcf)) ||
    ((head4[0] === 0xce || head4[0] === 0xcf) && head4[1] === 0xfa && head4[2] === 0xed && head4[3] === 0xfe);

  if (
    (head4[0] === 0x4d && head4[1] === 0x5a) || // MZ (PE/EXE/DLL)
    (head4[0] === 0x7f && head4[1] === 0x45 && head4[2] === 0x4c && head4[3] === 0x46) || // ELF
    (head4[0] === 0x50 && head4[1] === 0x4b && head4[2] === 0x03 && head4[3] === 0x04) || // ZIP/DOCX/JAR
    isMachO
  ) {
    return {
      ok: false,
      reason: 'Signature binaire exécutable ou archive détectée et bloquée.',
      suspicious: true
    };
  }

  // Magic-byte validation by declared format
  if (ext === '.png') {
    const isPng =
      params.buffer.length >= 8 &&
      params.buffer[0] === 0x89 &&
      params.buffer[1] === 0x50 &&
      params.buffer[2] === 0x4e &&
      params.buffer[3] === 0x47 &&
      params.buffer[4] === 0x0d &&
      params.buffer[5] === 0x0a &&
      params.buffer[6] === 0x1a &&
      params.buffer[7] === 0x0a;
    if (!isPng) {
      return { ok: false, reason: 'Signature PNG invalide (usurpation d’extension détectée).', suspicious: true };
    }
  } else if (ext === '.jpg' || ext === '.jpeg') {
    const isJpeg =
      params.buffer.length >= 3 &&
      params.buffer[0] === 0xff &&
      params.buffer[1] === 0xd8 &&
      params.buffer[2] === 0xff;
    if (!isJpeg) {
      return { ok: false, reason: 'Signature JPEG invalide (usurpation d’extension détectée).', suspicious: true };
    }
  } else if (ext === '.json') {
    const text = params.buffer.toString('utf8');
    if (text.includes('\u0000')) {
      return { ok: false, reason: 'Contenu binaire détecté dans un fichier JSON.', suspicious: true };
    }
    try {
      JSON.parse(text);
    } catch {
      return { ok: false, reason: 'Structure JSON invalide.', suspicious: false };
    }
  } else {
    // .txt or .log: must be clean UTF-8 text without null bytes, shebangs, or active HTML/script payloads
    if (params.buffer.includes(0x00)) {
      return { ok: false, reason: 'Octets nuls binaires détectés dans un fichier texte.', suspicious: true };
    }
    const fullText = params.buffer.toString('utf8');
    if (fullText.startsWith('#!')) {
      return { ok: false, reason: 'Script exécutable (shebang) bloqué dans un fichier texte.', suspicious: true };
    }
    if (/<script[\s>]|<svg[\s>]|<iframe[\s>]|<!doctype\s+html|javascript:|on(error|load)\s*=/i.test(fullText)) {
      return { ok: false, reason: 'Balises HTML/Script actives bloquées dans un fichier de log.', suspicious: true };
    }
  }

  return {
    ok: true,
    safeOriginalName: baseName || `evidence${ext}`,
    ext,
    sha256: sha256Hex(params.buffer)
  };
}

/**
 * Verify a resolved file path remains strictly inside a target directory.
 */
export function resolveConfinedPath(baseDir: string, filename: string): string | null {
  const safeBase = path.resolve(baseDir);
  const candidate = path.resolve(safeBase, filename);
  if (!candidate.startsWith(safeBase + path.sep)) {
    return null;
  }
  return candidate;
}

/**
 * In-memory sliding-window rate limiter (zero external dependency).
 */
export class MemoryRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(windowMs: number, maxRequests: number) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  check(key: string): { allowed: boolean; remaining: number; retryAfterSec: number } {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) || []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    recent.push(now);
    this.hits.set(key, recent);

    // Opportunistic cleanup to keep memory bounded
    if (this.hits.size > 5000) {
      for (const [k, timestamps] of this.hits.entries()) {
        const filtered = timestamps.filter((ts) => ts > cutoff);
        if (filtered.length === 0) this.hits.delete(k);
        else this.hits.set(k, filtered);
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      retryAfterSec: 0
    };
  }
}

// ==================== RFC 6238 TOTP (2FA) & AES-256-GCM AT-REST ENCRYPTION ====================

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(input: string): Buffer {
  const cleaned = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20));
}

export function generateTotpCode(base32Secret: string, timestampMs = Date.now(), stepSec = 30): string {
  const key = base32Decode(base32Secret);
  const counter = Math.floor(timestampMs / 1000 / stepSec);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(
  base32Secret: string,
  submittedCode: string,
  windowSteps = 1,
  timestampMs = Date.now(),
  lastUsedStep?: number | null
): { valid: boolean; step: number | null } {
  const cleanCode = submittedCode.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanCode)) return { valid: false, step: null };
  const currentStep = Math.floor(timestampMs / 1000 / 30);
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const step = currentStep + delta;
    if (typeof lastUsedStep === 'number' && step <= lastUsedStep) {
      continue; // Block TOTP replay within the same or older 30s time step
    }
    const candidate = generateTotpCode(base32Secret, step * 30_000);
    if (timingSafeStringEqual(cleanCode, candidate)) {
      return { valid: true, step };
    }
  }
  return { valid: false, step: null };
}

export function buildOtpAuthUri(issuer: string, email: string, secret: string): string {
  const label = encodeURIComponent(`${issuer}:${email}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: '6',
    period: '30'
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

export function encryptSecret(plaintext: string, keyMaterial: string): string {
  const key = crypto.createHash('sha256').update(`totp-enc:${keyMaterial}`).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1$${iv.toString('hex')}$${authTag.toString('hex')}$${ciphertext.toString('hex')}`;
}

export function decryptSecret(encoded: string, keyMaterial: string): string | null {
  try {
    const parts = encoded.split('$');
    if (parts.length !== 4 || parts[0] !== 'v1') return null;
    const [, ivHex, tagHex, cipherHex] = parts;
    const key = crypto.createHash('sha256').update(`totp-enc:${keyMaterial}`).digest();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(cipherHex, 'hex')),
      decipher.final()
    ]);
    return plain.toString('utf8');
  } catch {
    return null;
  }
}

const RECOVERY_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const bytes = crypto.randomBytes(8);
    let raw = '';
    for (let j = 0; j < 8; j++) {
      raw += RECOVERY_CHARS[bytes[j] % RECOVERY_CHARS.length];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4)}`);
  }
  return codes;
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

// ==================== SERVER-SIDE PROGRESS SCHEMA SANITIZER ====================

const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

function clampServerPct(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function clampServerInt(v: unknown, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(max, Math.floor(v)));
}

function sanitizeSafeIdArray(raw: unknown, maxItems: number): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && SAFE_ID_PATTERN.test(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

function sanitizeShortText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

/**
 * Strictly validate and sanitize client-submitted TraineeProgress before storing in SQLite.
 * Blocks prototype pollution, unbounded arrays, out-of-range scores, and HTML/script payloads.
 */
export function sanitizeServerProgress(raw: unknown): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Objet de progression invalide.' };
  }

  for (const key of Object.keys(raw)) {
    if (FORBIDDEN_OBJECT_KEYS.has(key)) {
      return { ok: false, error: 'Clé interdite détectée dans la progression.' };
    }
  }

  // 1. Modules map
  const cleanModules: Record<string, unknown> = {};
  if (isPlainObject(raw.modules)) {
    let modCount = 0;
    for (const [modId, entry] of Object.entries(raw.modules)) {
      if (modCount >= 30) break;
      if (FORBIDDEN_OBJECT_KEYS.has(modId) || !SAFE_ID_PATTERN.test(modId) || !isPlainObject(entry)) {
        continue;
      }
      const coursePassed = entry.coursePassed === true;
      const labPassed = coursePassed && entry.labPassed === true;
      const bestQuizScore = clampServerPct(entry.bestQuizScore);
      const completedAt =
        typeof entry.completedAt === 'string' && !Number.isNaN(Date.parse(entry.completedAt))
          ? sanitizeShortText(entry.completedAt, 40)
          : undefined;
      cleanModules[modId] = {
        coursePassed,
        bestQuizScore,
        labPassed,
        ...(completedAt ? { completedAt } : {})
      };
      modCount++;
    }
  }

  // 2. Certification attempts
  const cleanCertAttempts: Array<Record<string, unknown>> = [];
  if (Array.isArray(raw.certAttempts)) {
    for (const item of raw.certAttempts) {
      if (cleanCertAttempts.length >= 100) break;
      if (!isPlainObject(item)) continue;
      const certId = typeof item.certId === 'string' && SAFE_ID_PATTERN.test(item.certId) ? item.certId : '';
      if (!certId) continue;
      const mode = item.mode === 'examen' || item.mode === 'entrainement' ? item.mode : 'examen';
      const totalCount = Math.max(1, clampServerInt(item.totalCount, 200));
      const correctCount = clampServerInt(item.correctCount, totalCount);
      cleanCertAttempts.push({
        certId,
        date: sanitizeShortText(item.date, 40) || '—',
        mode,
        scorePercent: clampServerPct(item.scorePercent),
        passed: item.passed === true,
        correctCount,
        totalCount,
        missedQuestionIds: sanitizeSafeIdArray(item.missedQuestionIds, 200)
      });
    }
  }

  // 3. Ops progress
  const rawOps = isPlainObject(raw.ops) ? raw.ops : {};
  const cleanOps = {
    bestShiftScore:
      rawOps.bestShiftScore === null || rawOps.bestShiftScore === undefined ? null : clampServerPct(rawOps.bestShiftScore),
    shiftsCompleted: clampServerInt(rawOps.shiftsCompleted, 10_000),
    passedDetectionIds: sanitizeSafeIdArray(rawOps.passedDetectionIds, 100),
    bestInterviewScore:
      rawOps.bestInterviewScore === null || rawOps.bestInterviewScore === undefined
        ? null
        : clampServerPct(rawOps.bestInterviewScore),
    interviewsCompleted: clampServerInt(rawOps.interviewsCompleted, 10_000),
    masteredFlashcardIds: sanitizeSafeIdArray(rawOps.masteredFlashcardIds, 1000),
    missedCertQuestionIds: sanitizeSafeIdArray(rawOps.missedCertQuestionIds, 500),
    passedTicketIds: sanitizeSafeIdArray(rawOps.passedTicketIds, 100),
    completedPurpleIds: sanitizeSafeIdArray(rawOps.completedPurpleIds, 100),
    passedCertLabIds: sanitizeSafeIdArray(rawOps.passedCertLabIds, 100),
    passedHuntIds: sanitizeSafeIdArray(rawOps.passedHuntIds, 100)
  };

  return {
    ok: true,
    data: {
      modules: cleanModules,
      certAttempts: cleanCertAttempts,
      ops: cleanOps
    }
  };
}



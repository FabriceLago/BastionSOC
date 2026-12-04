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

  // Block executable / script signatures (MZ Windows PE, ELF Linux, Mach-O, HTML/SVG/PHP)
  const head4 = params.buffer.subarray(0, 4);
  if (
    (head4[0] === 0x4d && head4[1] === 0x5a) || // MZ (PE/EXE/DLL)
    (head4[0] === 0x7f && head4[1] === 0x45 && head4[2] === 0x4c && head4[3] === 0x46) || // ELF
    (head4[0] === 0x50 && head4[1] === 0x4b && head4[2] === 0x03 && head4[3] === 0x04) // ZIP/DOCX/JAR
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
    // .txt or .log: must be clean UTF-8 text without null bytes or HTML script tags
    if (params.buffer.includes(0x00)) {
      return { ok: false, reason: 'Octets nuls binaires détectés dans un fichier texte.', suspicious: true };
    }
    const sample = params.buffer.subarray(0, 4096).toString('utf8');
    if (/<script[\s>]|<svg[\s>]|<!doctype\s+html/i.test(sample)) {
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

  constructor(
    private readonly windowMs: number,
    private readonly maxRequests: number
  ) {}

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

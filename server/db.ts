import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(currentDir, '..', 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'bastion_soc.db');

fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
fs.mkdirSync(UPLOADS_DIR, { recursive: true, mode: 0o700 });

export const db = new DatabaseSync(DB_PATH);

// Restrict database and WAL/SHM file permissions on POSIX filesystems
for (const filePath of [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`]) {
  try {
    if (fs.existsSync(filePath)) {
      fs.chmodSync(filePath, 0o600);
    }
  } catch {
    // Ignore on filesystems that do not support chmod
  }
}

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'trainee' CHECK(role IN ('trainee', 'admin')),
    totp_secret_enc TEXT,
    totp_enabled INTEGER NOT NULL DEFAULT 0,
    totp_last_used_step INTEGER,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_recovery_codes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_recovery_codes_user_id ON user_recovery_codes(user_id);

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    csrf_token TEXT NOT NULL,
    ip_address TEXT NOT NULL,
    user_agent TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
  CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_resets_token_hash ON password_resets(token_hash);

  CREATE TABLE IF NOT EXISTS user_progress (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    progress_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS evidence_uploads (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    original_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    sha256 TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_uploads_user_id ON evidence_uploads(user_id);

  CREATE TABLE IF NOT EXISTS security_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK(severity IN ('INFO', 'MEDIUM', 'HIGH', 'CRITICAL')),
    ip_address TEXT NOT NULL,
    user_id TEXT,
    path TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_sec_events_created ON security_events(created_at DESC);

  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

// Safe idempotent migration for pre-existing databases created before 2FA columns
try {
  const userCols = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
  const colNames = new Set(userCols.map((c) => c.name));
  if (!colNames.has('totp_secret_enc')) {
    db.exec('ALTER TABLE users ADD COLUMN totp_secret_enc TEXT');
  }
  if (!colNames.has('totp_enabled')) {
    db.exec('ALTER TABLE users ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0');
  }
  if (!colNames.has('totp_last_used_step')) {
    db.exec('ALTER TABLE users ADD COLUMN totp_last_used_step INTEGER');
  }
} catch {
  // Ignore if columns already exist
}

export interface DbUser {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  role: 'trainee' | 'admin';
  totp_secret_enc: string | null;
  totp_enabled: number;
  totp_last_used_step: number | null;
  failed_login_attempts: number;
  locked_until: number | null;
  created_at: string;
  updated_at: string;
}

export interface DbSession {
  id: string;
  user_id: string;
  token_hash: string;
  csrf_token: string;
  ip_address: string;
  user_agent: string;
  expires_at: number;
  created_at: string;
}

export interface DbSecurityEvent {
  id: number;
  event_type: string;
  severity: 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ip_address: string;
  user_id: string | null;
  path: string;
  details: string;
  created_at: string;
}

export function logSecurityEvent(params: {
  eventType: string;
  severity: 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ip: string;
  userId?: string | null;
  path: string;
  details: string;
}): void {
  try {
    const stmt = db.prepare(
      `INSERT INTO security_events (event_type, severity, ip_address, user_id, path, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    stmt.run(
      params.eventType.slice(0, 80),
      params.severity,
      params.ip.slice(0, 64),
      params.userId ?? null,
      params.path.slice(0, 160),
      params.details.slice(0, 500),
      new Date().toISOString()
    );
  } catch {
    // Avoid cascading failures during logging
  }
}

export function purgeExpiredTokens(): void {
  const now = Date.now();
  try {
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
    db.prepare('DELETE FROM password_resets WHERE expires_at <= ? OR used_at IS NOT NULL').run(now);
  } catch {
    // Best effort cleanup
  }
}

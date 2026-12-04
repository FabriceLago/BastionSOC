export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: 'trainee' | 'admin';
  totpEnabled?: boolean;
  createdAt: string;
}

export interface AuthSessionState {
  authenticated: boolean;
  user: AuthUser | null;
  adminClaimed: boolean;
  envAdminPasscodeConfigured: boolean;
  serverAvailable: boolean;
}

export interface ActiveSessionRecord {
  id: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface TwoFactorSetupPayload {
  secret: string;
  otpauthUri: string;
  issuer: string;
  account: string;
}

export interface EvidenceUploadRecord {
  id: string;
  module_id: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  sha256: string;
  created_at: string;
}

export interface SecurityEventRecord {
  id: number;
  event_type: string;
  severity: 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ip_address: string;
  user_id: string | null;
  path: string;
  details: string;
  created_at: string;
}

export interface AdminOverviewData {
  metrics: {
    userCount: number;
    activeSessions: number;
    uploadCount: number;
    highAlerts: number;
  };
  environmentChecks: {
    productionMode: boolean;
    httpsEnforcedInProd: boolean;
    sessionSecretFromEnv: boolean;
    adminPasscodeFromEnv: boolean;
    appUrlConfigured: boolean;
    corsRestricted: boolean;
    parameterizedSql: boolean;
    csrfProtected: boolean;
    rateLimitingActive: boolean;
  };
}

// Held strictly in JS memory (never written to localStorage or sessionStorage)
let memoryCsrfToken: string | null = null;
let memoryBearerToken: string | null = null;

export function setSessionTokens(csrfToken: string | null, bearerToken?: string | null): void {
  memoryCsrfToken = csrfToken;
  if (bearerToken !== undefined) {
    memoryBearerToken = bearerToken;
  }
}

export function clearSessionTokens(): void {
  memoryCsrfToken = null;
  memoryBearerToken = null;
}

async function apiRequest<T>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown } = {}
): Promise<T> {
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    'X-Requested-With': 'BastionSOC'
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryCsrfToken && method !== 'GET') {
    headers['X-CSRF-Token'] = memoryCsrfToken;
  }
  if (memoryBearerToken) {
    headers['Authorization'] = `Bearer ${memoryBearerToken}`;
  }

  const response = await fetch(path, {
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const errMsg =
      typeof data.error === 'string' ? data.error : `Requête refusée (HTTP ${response.status}).`;
    throw new Error(errMsg);
  }

  return data as T;
}

export async function fetchSession(): Promise<AuthSessionState> {
  try {
    const res = await apiRequest<{
      authenticated: boolean;
      user: AuthUser | null;
      csrfToken: string | null;
      adminClaimed: boolean;
      envAdminPasscodeConfigured: boolean;
    }>('/api/auth/me');

    setSessionTokens(res.csrfToken ?? null);
    return {
      authenticated: res.authenticated,
      user: res.user,
      adminClaimed: res.adminClaimed,
      envAdminPasscodeConfigured: res.envAdminPasscodeConfigured,
      serverAvailable: true
    };
  } catch {
    return {
      authenticated: false,
      user: null,
      adminClaimed: false,
      envAdminPasscodeConfigured: false,
      serverAvailable: false
    };
  }
}

export async function registerAccount(payload: {
  email: string;
  displayName: string;
  password: string;
}): Promise<AuthSessionState> {
  const res = await apiRequest<{
    authenticated: boolean;
    user: AuthUser;
    csrfToken: string;
    sessionToken: string;
    adminClaimed: boolean;
    envAdminPasscodeConfigured: boolean;
  }>('/api/auth/register', { method: 'POST', body: payload });

  setSessionTokens(res.csrfToken, res.sessionToken);
  return {
    authenticated: res.authenticated,
    user: res.user,
    adminClaimed: res.adminClaimed,
    envAdminPasscodeConfigured: res.envAdminPasscodeConfigured,
    serverAvailable: true
  };
}

export async function loginAccount(payload: {
  email: string;
  password: string;
  totpCode?: string;
}): Promise<
  | { requiresTwoFactor: true; message: string }
  | { requiresTwoFactor: false; session: AuthSessionState }
> {
  const res = await apiRequest<{
    authenticated: boolean;
    requiresTwoFactor?: boolean;
    message?: string;
    user?: AuthUser;
    csrfToken?: string;
    sessionToken?: string;
    adminClaimed?: boolean;
    envAdminPasscodeConfigured?: boolean;
  }>('/api/auth/login', { method: 'POST', body: payload });

  if (res.requiresTwoFactor) {
    return {
      requiresTwoFactor: true,
      message: res.message || 'Code 2FA TOTP à 6 chiffres ou code de secours requis.'
    };
  }

  setSessionTokens(res.csrfToken ?? null, res.sessionToken ?? null);
  return {
    requiresTwoFactor: false,
    session: {
      authenticated: res.authenticated,
      user: res.user ?? null,
      adminClaimed: Boolean(res.adminClaimed),
      envAdminPasscodeConfigured: Boolean(res.envAdminPasscodeConfigured),
      serverAvailable: true
    }
  };
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } finally {
    clearSessionTokens();
  }
}

export async function requestPasswordReset(email: string): Promise<{
  message: string;
  expiresInMinutes: number;
  previewResetToken?: string;
}> {
  return apiRequest('/api/auth/request-reset', { method: 'POST', body: { email } });
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<{ message: string }> {
  const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: { token, newPassword }
  });
  clearSessionTokens();
  return res;
}

export async function fetchServerProgress(): Promise<{ progress: unknown; updatedAt: string | null }> {
  return apiRequest('/api/progress');
}

export async function saveServerProgress(progress: unknown): Promise<void> {
  await apiRequest('/api/progress', { method: 'PUT', body: { progress } });
}

export async function fetchEvidenceUploads(): Promise<{ uploads: EvidenceUploadRecord[] }> {
  return apiRequest('/api/evidence');
}

export async function uploadEvidenceFile(payload: {
  filename: string;
  mimeType: string;
  contentBase64: string;
  moduleId: string;
}): Promise<{ upload: EvidenceUploadRecord }> {
  return apiRequest('/api/evidence/upload', { method: 'POST', body: payload });
}

export async function claimAdminRole(passcode: string): Promise<{ ok: boolean; user: AuthUser }> {
  const res = await apiRequest<{
    ok: boolean;
    user: AuthUser;
    csrfToken?: string;
    sessionToken?: string;
  }>('/api/admin/claim', { method: 'POST', body: { passcode } });
  if (res.csrfToken) {
    setSessionTokens(res.csrfToken, res.sessionToken);
  }
  return { ok: res.ok, user: res.user };
}

export async function fetchAdminOverview(): Promise<AdminOverviewData> {
  return apiRequest('/api/admin/overview');
}

export async function fetchAdminSecurityEvents(): Promise<{ events: SecurityEventRecord[] }> {
  return apiRequest('/api/admin/security-events');
}

export async function setupTwoFactor(): Promise<TwoFactorSetupPayload> {
  return apiRequest('/api/auth/2fa/setup', { method: 'POST' });
}

export async function enableTwoFactor(code: string): Promise<{
  ok: boolean;
  user: AuthUser;
  recoveryCodes: string[];
}> {
  return apiRequest('/api/auth/2fa/enable', { method: 'POST', body: { code } });
}

export async function disableTwoFactor(
  password: string,
  code: string
): Promise<{ ok: boolean; user: AuthUser }> {
  return apiRequest('/api/auth/2fa/disable', { method: 'POST', body: { password, code } });
}

export async function fetchActiveSessions(): Promise<{ sessions: ActiveSessionRecord[] }> {
  return apiRequest('/api/auth/sessions');
}

export async function revokeSession(
  sessionId: string
): Promise<{ ok: boolean; revokedCurrent: boolean }> {
  return apiRequest(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
}

export async function revokeOtherSessions(): Promise<{ ok: boolean; revokedCount: number }> {
  return apiRequest('/api/auth/sessions/revoke-others', { method: 'POST' });
}

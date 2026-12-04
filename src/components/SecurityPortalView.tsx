import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  Lock,
  LogOut,
  KeyRound,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileCheck2,
  Smartphone,
  Monitor,
  Trash2,
  Copy
} from 'lucide-react';
import {
  ActiveSessionRecord,
  AdminOverviewData,
  AuthSessionState,
  EvidenceUploadRecord,
  SecurityEventRecord,
  TwoFactorSetupPayload,
  claimAdminRole,
  confirmPasswordReset,
  disableTwoFactor,
  enableTwoFactor,
  fetchActiveSessions,
  fetchAdminOverview,
  fetchAdminSecurityEvents,
  fetchEvidenceUploads,
  loginAccount,
  logoutAccount,
  registerAccount,
  requestPasswordReset,
  revokeOtherSessions,
  revokeSession,
  setupTwoFactor,
  uploadEvidenceFile
} from '../utils/apiClient';

interface SecurityPortalViewProps {
  session: AuthSessionState;
  onSessionChange: (next: AuthSessionState) => void;
  onAfterLoginSync: () => Promise<void>;
}

const MAX_CLIENT_UPLOAD_BYTES = 2 * 1024 * 1024;
const ACCEPTED_EXT_LIST = '.txt,.log,.json,.png,.jpg,.jpeg';

export const SecurityPortalView: React.FC<SecurityPortalViewProps> = ({
  session,
  onSessionChange,
  onAfterLoginSync
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [previewResetToken, setPreviewResetToken] = useState<string | null>(null);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [loginTotpCode, setLoginTotpCode] = useState('');

  // 2FA TOTP management
  const [totpSetup, setTotpSetup] = useState<TwoFactorSetupPayload | null>(null);
  const [totpVerifyCode, setTotpVerifyCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [disablePwd, setDisablePwd] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [totpBusy, setTotpBusy] = useState(false);
  const [totpMsg, setTotpMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Active Sessions
  const [activeSessions, setActiveSessions] = useState<ActiveSessionRecord[]>([]);
  const [sessionsBusy, setSessionsBusy] = useState(false);
  const [sessionsMsg, setSessionsMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Evidence uploads
  const [uploads, setUploads] = useState<EvidenceUploadRecord[]>([]);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Admin claim & security console
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminMsg, setAdminMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [adminOverview, setAdminOverview] = useState<AdminOverviewData | null>(null);
  const [securityEvents, setSecurityEvents] = useState<SecurityEventRecord[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const refreshUploads = useCallback(async () => {
    if (!session.authenticated) {
      setUploads([]);
      return;
    }
    try {
      const res = await fetchEvidenceUploads();
      setUploads(res.uploads);
    } catch {
      // Ignore transient errors
    }
  }, [session.authenticated]);

  const refreshSessions = useCallback(async () => {
    if (!session.authenticated) {
      setActiveSessions([]);
      return;
    }
    setSessionsBusy(true);
    try {
      const res = await fetchActiveSessions();
      setActiveSessions(res.sessions);
    } catch {
      // Ignore transient errors
    } finally {
      setSessionsBusy(false);
    }
  }, [session.authenticated]);

  const refreshAdminData = useCallback(async () => {
    if (!session.authenticated || session.user?.role !== 'admin') {
      setAdminOverview(null);
      setSecurityEvents([]);
      return;
    }
    setLoadingAdmin(true);
    try {
      const [ov, ev] = await Promise.all([fetchAdminOverview(), fetchAdminSecurityEvents()]);
      setAdminOverview(ov);
      setSecurityEvents(ev.events);
    } catch (err) {
      setAdminMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Impossible de charger la console administrateur.'
      });
    } finally {
      setLoadingAdmin(false);
    }
  }, [session.authenticated, session.user?.role]);

  useEffect(() => {
    refreshUploads();
    refreshSessions();
  }, [refreshUploads, refreshSessions]);

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      const res = await loginAccount({
        email,
        password,
        ...(requiresTwoFactor && loginTotpCode.trim() ? { totpCode: loginTotpCode.trim() } : {})
      });
      if (res.requiresTwoFactor) {
        setRequiresTwoFactor(true);
        setAuthMsg({ kind: 'ok', text: res.message });
        return;
      }
      onSessionChange(res.session);
      setPassword('');
      setLoginTotpCode('');
      setRequiresTwoFactor(false);
      setAuthMsg({ kind: 'ok', text: 'Session authentifiée ouverte et sécurisée.' });
      await onAfterLoginSync();
    } catch (err) {
      setAuthMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Connexion refusée.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStartTwoFactorSetup = async () => {
    setTotpBusy(true);
    setTotpMsg(null);
    setRecoveryCodes(null);
    try {
      const setup = await setupTwoFactor();
      setTotpSetup(setup);
    } catch (err) {
      setTotpMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Impossible d’initialiser la clé 2FA.'
      });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleEnableTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    setTotpBusy(true);
    setTotpMsg(null);
    try {
      const res = await enableTwoFactor(totpVerifyCode.trim());
      setRecoveryCodes(res.recoveryCodes);
      setTotpSetup(null);
      setTotpVerifyCode('');
      onSessionChange({ ...session, user: res.user });
      setTotpMsg({
        kind: 'ok',
        text: 'Double facteur (2FA TOTP) activé. Conservez immédiatement vos 8 codes de secours (affichés une seule fois).'
      });
    } catch (err) {
      setTotpMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Activation 2FA refusée.'
      });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleDisableTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    setTotpBusy(true);
    setTotpMsg(null);
    try {
      const res = await disableTwoFactor(disablePwd, disableCode.trim());
      setDisablePwd('');
      setDisableCode('');
      setRecoveryCodes(null);
      onSessionChange({ ...session, user: res.user });
      setTotpMsg({ kind: 'ok', text: 'Double facteur 2FA désactivé sur ce compte.' });
    } catch (err) {
      setTotpMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Désactivation 2FA refusée.'
      });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setSessionsMsg(null);
    try {
      const res = await revokeSession(sessionId);
      if (res.revokedCurrent) {
        onSessionChange({ ...session, authenticated: false, user: null });
        setActiveSessions([]);
        setAuthMsg({ kind: 'ok', text: 'Session actuelle révoquée.' });
      } else {
        setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
        setSessionsMsg({ kind: 'ok', text: 'Session distante révoquée immédiatement.' });
      }
    } catch (err) {
      setSessionsMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Impossible de révoquer la session.'
      });
    }
  };

  const handleRevokeOthers = async () => {
    setSessionsMsg(null);
    try {
      const res = await revokeOtherSessions();
      await refreshSessions();
      setSessionsMsg({
        kind: 'ok',
        text:
          res.revokedCount > 0
            ? `${res.revokedCount} autre(s) session(s) révoquée(s) à distance.`
            : 'Aucune autre session active à révoquer.'
      });
    } catch (err) {
      setSessionsMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Échec de la révocation globale.'
      });
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      const next = await registerAccount({ email, displayName, password });
      onSessionChange(next);
      setPassword('');
      setAuthMsg({ kind: 'ok', text: 'Compte stagiaire créé avec hachage scrypt et session protégée.' });
      await onAfterLoginSync();
    } catch (err) {
      setAuthMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Inscription refusée.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    setPreviewResetToken(null);
    try {
      const res = await requestPasswordReset(email);
      setAuthMsg({ kind: 'ok', text: res.message });
      if (res.previewResetToken) {
        setPreviewResetToken(res.previewResetToken);
        setResetToken(res.previewResetToken);
      }
    } catch (err) {
      setAuthMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Demande refusée.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      const res = await confirmPasswordReset(resetToken, newPassword);
      setAuthMsg({ kind: 'ok', text: res.message });
      setResetToken('');
      setNewPassword('');
      setPreviewResetToken(null);
      setAuthTab('login');
      onSessionChange({
        ...session,
        authenticated: false,
        user: null
      });
    } catch (err) {
      setAuthMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Réinitialisation refusée.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAccount();
    onSessionChange({
      ...session,
      authenticated: false,
      user: null
    });
    setAdminOverview(null);
    setSecurityEvents([]);
    setAuthMsg({ kind: 'ok', text: 'Session révoquée côté serveur et cookie effacé.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadMsg(null);
    if (file.size > MAX_CLIENT_UPLOAD_BYTES) {
      setUploadMsg({ kind: 'err', text: 'Fichier bloqué : taille maximale autorisée 2 Mo.' });
      return;
    }

    setUploadBusy(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Impossible de lire le fichier sélectionné.'));
        reader.readAsDataURL(file);
      });

      const res = await uploadEvidenceFile({
        filename: file.name,
        mimeType: file.type || 'text/plain',
        contentBase64: base64,
        moduleId: 'soc-evidence'
      });

      setUploads((prev) => [res.upload, ...prev]);
      setUploadMsg({
        kind: 'ok',
        text: `Preuve vérifiée et archivée (${res.upload.original_name} · SHA-256 ${res.upload.sha256.slice(0, 14)}…).`
      });
    } catch (err) {
      setUploadMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Envoi refusé par la validation serveur.'
      });
    } finally {
      setUploadBusy(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);
    try {
      const res = await claimAdminRole(adminPasscode);
      setAdminPasscode('');
      onSessionChange({
        ...session,
        user: res.user,
        adminClaimed: true
      });
      setAdminMsg({ kind: 'ok', text: 'Privilèges Administrateur SOC vérifiés et activés.' });
    } catch (err) {
      setAdminMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Activation administrateur refusée.'
      });
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs text-sky-400">Authentification · Preuves · Surveillance</div>
          <h1 className="text-3xl font-bold text-slate-50 mt-1">Compte &amp; Sécurité</h1>
        </div>
        {session.authenticated && session.user && (
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-rose-300 bg-[#111827] border border-slate-800 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Déconnexion sécurisée
          </button>
        )}
      </div>

      {!session.serverAvailable && (
        <div className="p-4 bg-amber-950/25 border border-amber-800/60 rounded-xl text-xs sm:text-sm text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Le serveur sécurisé d’authentification n’est pas joignable sur cet hébergement statique.
            Vos cours, labos et examens restent utilisables avec stockage local validé.
          </span>
        </div>
      )}

      {/* Account Authentication or Active Session */}
      {!session.authenticated ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg w-fit">
              {(
                [
                  { id: 'login', label: 'Connexion' },
                  { id: 'register', label: 'Créer un compte' },
                  { id: 'reset', label: 'Mot de passe oublié' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setAuthTab(tab.id);
                    setAuthMsg(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    authTab === tab.id ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {authTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-xs font-medium text-slate-300">
                    Email professionnel ou personnel
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyste@bastion-soc.local"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="auth-pwd" className="text-xs font-medium text-slate-300">
                    Mot de passe
                  </label>
                  <input
                    id="auth-pwd"
                    type="password"
                    required
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                {requiresTwoFactor && (
                  <div className="space-y-1.5 p-3.5 bg-[#0B0F17] border border-sky-800/70 rounded-lg">
                    <label htmlFor="auth-totp" className="text-xs font-semibold text-sky-300">
                      Double Facteur (2FA) — Code TOTP à 6 chiffres ou code de secours (XXXX-XXXX)
                    </label>
                    <input
                      id="auth-totp"
                      type="text"
                      required
                      maxLength={16}
                      value={loginTotpCode}
                      onChange={(e) => setLoginTotpCode(e.target.value)}
                      placeholder="123456 ou ABCD-EFGH"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#111827] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={authBusy || !session.serverAvailable}
                  className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg transition-colors"
                >
                  {authBusy
                    ? 'Vérification en cours…'
                    : requiresTwoFactor
                    ? 'Valider le code 2FA et se connecter'
                    : 'Se connecter'}
                </button>
              </form>
            )}

            {authTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="text-xs font-medium text-slate-300">
                    Nom d’analyste
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ex. Fabrice L."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="text-xs font-medium text-slate-300">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyste@bastion-soc.local"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-pwd" className="text-xs font-medium text-slate-300">
                    Mot de passe robuste (10+ car., majuscule, minuscule, chiffre, symbole)
                  </label>
                  <input
                    id="reg-pwd"
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ex. Bastion#2026!"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy || !session.serverAvailable}
                  className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg transition-colors"
                >
                  {authBusy ? 'Création sécurisée…' : 'Créer mon compte stagiaire'}
                </button>
              </form>
            )}

            {authTab === 'reset' && (
              <div className="space-y-6">
                <form onSubmit={handleRequestReset} className="space-y-3">
                  <div className="text-xs font-semibold text-slate-200">
                    1. Demander un jeton de réinitialisation (expiration stricte : 15 minutes)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email du compte"
                      className="flex-1 min-w-[200px] px-3.5 py-2 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="submit"
                      disabled={authBusy || !session.serverAvailable}
                      className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg whitespace-nowrap"
                    >
                      Générer le lien
                    </button>
                  </div>
                  {previewResetToken && (
                    <div className="p-3 bg-[#0B0F17] border border-sky-800/70 rounded-lg text-xs font-mono text-sky-300 break-all">
                      Jeton de test (mode prévisualisation uniquement, expire dans 15 min) : {previewResetToken}
                    </div>
                  )}
                </form>

                <form onSubmit={handleConfirmReset} className="space-y-3 pt-4 border-t border-slate-800">
                  <div className="text-xs font-semibold text-slate-200">
                    2. Définir un nouveau mot de passe (usage unique + révocation des sessions)
                  </div>
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Jeton de réinitialisation"
                    className="w-full px-3.5 py-2 text-xs font-mono bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <input
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nouveau mot de passe (10+ car., complexe)"
                    className="w-full px-3.5 py-2 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    disabled={authBusy || !session.serverAvailable}
                    className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg"
                  >
                    Valider la réinitialisation
                  </button>
                </form>
              </div>
            )}

            {authMsg && (
              <div
                className={`p-3.5 rounded-lg border text-xs flex items-start gap-2 ${
                  authMsg.kind === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                }`}
              >
                {authMsg.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{authMsg.text}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Shield className="w-4 h-4 text-sky-400" />
              <span>Protections actives côté serveur</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li>• Hachage robuste scrypt avec sel aléatoire et comparaison à temps constant.</li>
              <li>• Verrouillage automatique 15 min après 5 tentatives échouées + limitation de débit par IP.</li>
              <li>• Cookies de session HttpOnly sécurisés + jeton anti-CSRF par session.</li>
              <li>• Base SQLite locale isolée avec 100 % de requêtes paramétrées.</li>
              <li>• Liens de réinitialisation expirant automatiquement au bout de 15 minutes (usage unique).</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active Session Summary */}
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono text-emerald-400">
                Session authentifiée · Rôle : {session.user?.role === 'admin' ? 'Administrateur SOC' : 'Stagiaire'} · 2FA TOTP :{' '}
                {session.user?.totpEnabled ? 'Actif' : 'Non activé'}
              </div>
              <h2 className="text-xl font-bold text-slate-50">{session.user?.displayName}</h2>
              <div className="text-xs font-mono text-slate-400">{session.user?.email}</div>
            </div>
            <div className="text-xs text-slate-400">
              Progression synchronisée en base SQLite (requêtes paramétrées + protection CSRF)
            </div>
          </div>

          {/* Idea 5A: Genuine 2FA TOTP & One-Time Recovery Codes */}
          <section className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  Authentification à Double Facteur (2FA TOTP · RFC 6238)
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  Compatible Google Authenticator, Aegis, Ente Auth, 1Password et Bitwarden. Clé
                  secrète chiffrée au repos (AES-256-GCM) et 8 codes de secours à usage unique hachés (scrypt).
                </p>
              </div>
              <div className="text-xs font-mono font-semibold">
                {session.user?.totpEnabled ? (
                  <span className="text-emerald-400">Statut : Activé</span>
                ) : (
                  <span className="text-amber-300">Statut : Recommandé</span>
                )}
              </div>
            </div>

            {!session.user?.totpEnabled ? (
              !totpSetup ? (
                <button
                  type="button"
                  disabled={totpBusy}
                  onClick={handleStartTwoFactorSetup}
                  className="px-4 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg transition-colors"
                >
                  {totpBusy ? 'Génération de la clé…' : 'Configurer le double facteur (2FA TOTP)'}
                </button>
              ) : (
                <div className="space-y-4 p-4 bg-[#0B0F17] border border-slate-800 rounded-lg">
                  <div className="space-y-2 text-xs">
                    <div className="font-semibold text-slate-100">
                      1. Ajoutez cette clé dans votre application Authenticator (30s · SHA-1 · 6 chiffres)
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="px-3 py-2 bg-[#111827] border border-slate-700 rounded-md font-mono text-sky-300 break-all">
                        {totpSetup.secret}
                      </code>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(totpSetup.secret)}
                        className="px-3 py-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md inline-flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copier clé
                      </button>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 break-all">
                      URI otpauth : {totpSetup.otpauthUri}
                    </div>
                  </div>

                  <form onSubmit={handleEnableTwoFactor} className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-800">
                    <div className="space-y-1 flex-1 min-w-[200px]">
                      <label className="text-xs font-medium text-slate-300">
                        2. Saisissez le code à 6 chiffres généré pour confirmer l’activation
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={8}
                        value={totpVerifyCode}
                        onChange={(e) => setTotpVerifyCode(e.target.value)}
                        placeholder="000000"
                        className="w-full px-3.5 py-2 text-sm font-mono bg-[#111827] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={totpBusy}
                      className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg whitespace-nowrap"
                    >
                      Activer la 2FA
                    </button>
                  </form>
                </div>
              )
            ) : (
              <form
                onSubmit={handleDisableTwoFactor}
                className="p-4 bg-[#0B0F17] border border-slate-800 rounded-lg space-y-3"
              >
                <div className="text-xs font-semibold text-slate-200">
                  Désactiver la double authentification (mot de passe + code 2FA requis)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    required
                    value={disablePwd}
                    onChange={(e) => setDisablePwd(e.target.value)}
                    placeholder="Mot de passe actuel"
                    className="px-3.5 py-2 text-xs bg-[#111827] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                  <input
                    type="text"
                    required
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value)}
                    placeholder="Code TOTP (6 chiffres) ou code de secours"
                    className="px-3.5 py-2 text-xs font-mono bg-[#111827] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={totpBusy}
                  className="px-4 py-2 text-xs font-semibold bg-rose-700 hover:bg-rose-600 text-white rounded-lg"
                >
                  Désactiver la 2FA
                </button>
              </form>
            )}

            {recoveryCodes && (
              <div className="p-4 bg-amber-950/25 border border-amber-800/60 rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-amber-200">
                    Vos 8 codes de secours à usage unique (affichage unique — stockez-les hors ligne)
                  </div>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(recoveryCodes.join('\n'))}
                    className="px-2.5 py-1 text-xs bg-amber-900/40 hover:bg-amber-900/60 text-amber-100 rounded-md inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    Copier les 8 codes
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs text-amber-100">
                  {recoveryCodes.map((c) => (
                    <div key={c} className="px-3 py-1.5 bg-[#0B0F17] border border-amber-900/50 rounded text-center">
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {totpMsg && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                  totpMsg.kind === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                }`}
              >
                {totpMsg.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{totpMsg.text}</span>
              </div>
            )}
          </section>

          {/* Idea 5B: Active Sessions Management & Remote Revocation */}
          <section className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-sky-400" />
                  Gestion des Sessions Actives ({activeSessions.length})
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Visualisez tous les appareils connectés à votre compte et révoquez immédiatement toute session suspecte.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={refreshSessions}
                  disabled={sessionsBusy}
                  className="px-3 py-1.5 text-xs bg-[#0B0F17] hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${sessionsBusy ? 'animate-spin' : ''}`} />
                  Actualiser
                </button>
                {activeSessions.length > 1 && (
                  <button
                    type="button"
                    onClick={handleRevokeOthers}
                    className="px-3 py-1.5 text-xs font-semibold bg-rose-900/50 hover:bg-rose-800/60 border border-rose-800 text-rose-200 rounded-lg whitespace-nowrap"
                  >
                    Révoquer les autres sessions
                  </button>
                )}
              </div>
            </div>

            {sessionsMsg && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                  sessionsMsg.kind === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                }`}
              >
                {sessionsMsg.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{sessionsMsg.text}</span>
              </div>
            )}

            <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg overflow-hidden">
              {activeSessions.map((s) => (
                <div
                  key={s.id}
                  className="p-4 bg-[#0B0F17] flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono">
                      <span className="text-slate-100 font-semibold">{s.ipAddress}</span>
                      {s.isCurrent && <span className="text-emerald-400">Session actuelle</span>}
                      <span className="text-slate-500 tabular-nums">
                        Ouverte : {new Date(s.createdAt).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-2xl">{s.userAgent}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(s.id)}
                    className="px-3 py-1.5 text-xs text-rose-300 hover:text-rose-200 bg-[#111827] border border-slate-800 hover:border-rose-800 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {s.isCurrent ? 'Fermer cette session' : 'Révoquer à distance'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Secure SOC Evidence File Upload */}
          <section className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-sky-400" />
                  Dépôt sécurisé de preuves d’investigation SOC
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Validation serveur stricte : extensions .txt, .log, .json, .png, .jpg · 2 Mo max ·
                  vérification des signatures binaires (magic bytes) et empreinte SHA-256.
                </p>
              </div>
              <label className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg cursor-pointer transition-colors whitespace-nowrap">
                {uploadBusy ? 'Analyse en cours…' : 'Déposer une preuve'}
                <input
                  type="file"
                  accept={ACCEPTED_EXT_LIST}
                  disabled={uploadBusy}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {uploadMsg && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                  uploadMsg.kind === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                }`}
              >
                {uploadMsg.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{uploadMsg.text}</span>
              </div>
            )}

            {uploads.length > 0 && (
              <div className="border border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Fichier</th>
                      <th className="px-4 py-2.5 font-medium">Type</th>
                      <th className="px-4 py-2.5 font-medium">Taille</th>
                      <th className="px-4 py-2.5 font-medium">SHA-256</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-[#0B0F17] font-mono">
                    {uploads.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-2.5 text-slate-100 inline-flex items-center gap-1.5">
                          <FileCheck2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{u.original_name}</span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-400">{u.mime_type}</td>
                        <td className="px-4 py-2.5 text-slate-300 tabular-nums">{formatBytes(u.size_bytes)}</td>
                        <td className="px-4 py-2.5 text-sky-300">{u.sha256.slice(0, 20)}…</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Locked Admin Routes & Suspicious Activity Monitor */}
          {session.user?.role !== 'admin' ? (
            <section className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0B0F17] border border-slate-800 flex items-center justify-center text-amber-400 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-slate-100">
                    Console Administrateur SOC (Routes /api/admin/* verrouillées)
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {!session.adminClaimed && !session.envAdminPasscodeConfigured
                      ? 'Aucun administrateur n’est encore configuré. Définissez un code secret robuste (10+ car.) pour revendiquer le rôle Administrateur une seule fois.'
                      : 'Saisissez le code administrateur configuré sur le serveur pour déverrouiller la surveillance des activités suspectes.'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleClaimAdmin} className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder={
                      !session.adminClaimed && !session.envAdminPasscodeConfigured
                        ? 'Définir le code secret Admin (10+ car., complexe)'
                        : 'Code secret Administrateur'
                    }
                    className="w-full pl-9 pr-4 py-2 text-sm bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg whitespace-nowrap"
                >
                  {!session.adminClaimed && !session.envAdminPasscodeConfigured
                    ? 'Initialiser le compte Admin'
                    : 'Déverrouiller Admin'}
                </button>
              </form>

              {adminMsg && (
                <div
                  className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                    adminMsg.kind === 'ok'
                      ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                      : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                  }`}
                >
                  {adminMsg.kind === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{adminMsg.text}</span>
                </div>
              )}
            </section>
          ) : (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-50">
                    Console Administrateur — Surveillance des Activités Suspectes
                  </h2>
                  <p className="text-xs text-slate-400">
                    Accès vérifié côté serveur (rôle admin requis). Journalisation temps réel des
                    échecs de connexion, blocages CSRF/CORS, sondes de fichiers et dépôts bloqués.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={refreshAdminData}
                  disabled={loadingAdmin}
                  className="px-3.5 py-2 text-xs font-medium bg-[#111827] hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-lg inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmin ? 'animate-spin' : ''}`} />
                  Actualiser
                </button>
              </div>

              {adminOverview && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                    <div className="text-xs text-slate-400">Comptes inscrits</div>
                    <div className="text-2xl font-bold font-mono text-slate-100 mt-1 tabular-nums">
                      {adminOverview.metrics.userCount}
                    </div>
                  </div>
                  <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                    <div className="text-xs text-slate-400">Sessions actives</div>
                    <div className="text-2xl font-bold font-mono text-sky-400 mt-1 tabular-nums">
                      {adminOverview.metrics.activeSessions}
                    </div>
                  </div>
                  <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                    <div className="text-xs text-slate-400">Preuves vérifiées</div>
                    <div className="text-2xl font-bold font-mono text-emerald-400 mt-1 tabular-nums">
                      {adminOverview.metrics.uploadCount}
                    </div>
                  </div>
                  <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                    <div className="text-xs text-slate-400">Alertes HIGH / CRITICAL</div>
                    <div className="text-2xl font-bold font-mono text-rose-400 mt-1 tabular-nums">
                      {adminOverview.metrics.highAlerts}
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 text-xs font-semibold text-slate-200">
                  Journal d’audit de sécurité (50 derniers événements)
                </div>
                <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#0B0F17] text-slate-400 border-b border-slate-800 sticky top-0">
                      <tr>
                        <th className="px-4 py-2.5">Sévérité</th>
                        <th className="px-4 py-2.5">Événement</th>
                        <th className="px-4 py-2.5">IP</th>
                        <th className="px-4 py-2.5">Détails</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {securityEvents.map((ev) => (
                        <tr key={ev.id} className="hover:bg-slate-800/30">
                          <td
                            className={`px-4 py-2.5 font-semibold whitespace-nowrap ${
                              ev.severity === 'CRITICAL' || ev.severity === 'HIGH'
                                ? 'text-rose-400'
                                : ev.severity === 'MEDIUM'
                                ? 'text-amber-300'
                                : 'text-sky-400'
                            }`}
                          >
                            {ev.severity}
                          </td>
                          <td className="px-4 py-2.5 text-slate-200 whitespace-nowrap">{ev.event_type}</td>
                          <td className="px-4 py-2.5 text-slate-400 whitespace-nowrap">{ev.ip_address}</td>
                          <td className="px-4 py-2.5 text-slate-300 font-sans">{ev.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

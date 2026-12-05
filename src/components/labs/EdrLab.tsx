import React, { useState, useMemo } from 'react';
import { Cpu, ShieldOff, ShieldCheck, Code2, CheckCircle2, AlertTriangle, HelpCircle, Network } from 'lucide-react';
import { EdrLabConfig, EdrProcessNode } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface EdrLabProps {
  config: EdrLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const EdrLab: React.FC<EdrLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [selectedPid, setSelectedPid] = useState<number>(config.processes[3]?.pid || config.processes[0].pid);
  const [base64Input, setBase64Input] = useState('');
  const [decodedText, setDecodedText] = useState('');
  const [decodeError, setDecodeError] = useState('');
  const [hostIsolated, setHostIsolated] = useState(alreadyPassed);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Analyse EDR, décodage PowerShell et isolation hôte déjà validés.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const steps: LabSolutionStep[] = [];
    if (config.requireHostIsolation) {
      steps.push({
        label: `Action de confinement obligatoire sur ${config.hostname}`,
        value: 'Cliquer sur « Isoler l’hôte (EDR) » en haut de la console',
        note: 'Coupe immédiatement les communications C2 tout en préservant l’accès forensique.'
      });
    }
    config.questions.forEach((q) => {
      steps.push({
        label: q.label,
        value: q.acceptedAnswers[0] || '',
        note: q.hint
      });
    });
    return steps;
  }, [config]);

  const selectedProc: EdrProcessNode =
    config.processes.find((p) => p.pid === selectedPid) || config.processes[0];

  const MAX_BASE64_LENGTH = 4096;

  const handleDecode = () => {
    setDecodeError('');
    const trimmed = base64Input.trim();
    if (!trimmed) {
      setDecodeError('Collez d’abord la chaîne encodée après le paramètre -enc.');
      return;
    }
    if (trimmed.length > MAX_BASE64_LENGTH) {
      setDecodeError(`Entrée trop longue (maximum ${MAX_BASE64_LENGTH} caractères).`);
      return;
    }
    try {
      const decoded = atob(trimmed).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
      setDecodedText(decoded);
    } catch {
      setDecodeError('Chaîne Base64 invalide. Copiez exactement le bloc après "-enc " sans espaces.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (config.requireHostIsolation && !hostIsolated) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message:
          'Refus du Maître de Stage : le poste WKSTN-FIN-042 communique toujours avec le serveur C2 ! Activez l’isolation réseau EDR avant de clôturer.'
      });
      return;
    }

    const wrongQuestions = config.questions.filter((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return !q.acceptedAnswers.some((acc) => acc.toLowerCase() === val);
    });

    if (wrongQuestions.length > 0) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `IOC erroné sur "${wrongQuestions[0].label}". Décodez le script Base64 dans l’atelier et inspectez WINWORD.EXE.`
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Investigation EDR, décodage PowerShell et isolation du poste validés.'
    });
    onPass();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: EDR Process Tree + Base64 Workbench */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
              <Cpu className="w-4 h-4 text-sky-400" />
              <span>Console EDR — Hôte {config.hostname}</span>
            </div>
            <button
              type="button"
              onClick={() => setHostIsolated((prev) => !prev)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                hostIsolated
                  ? 'bg-emerald-900/50 border border-emerald-700 text-emerald-200'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {hostIsolated ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Hôte isolé du réseau
                </>
              ) : (
                <>
                  <ShieldOff className="w-3.5 h-3.5" />
                  Isoler l’hôte (EDR)
                </>
              )}
            </button>
          </div>

          {/* Process Tree */}
          <div className="p-5 space-y-2 border-b border-slate-800">
            <div className="text-xs text-slate-400 mb-3">
              Arbre d’exécution des processus (cliquez sur un nœud pour inspecter sa ligne de commande)
            </div>
            {config.processes.map((proc, index) => {
              const isSelected = proc.pid === selectedPid;
              return (
                <button
                  key={proc.pid}
                  type="button"
                  onClick={() => setSelectedPid(proc.pid)}
                  style={{
                    marginLeft: `${index * 16}px`,
                    width: `calc(100% - ${index * 16}px)`
                  }}
                  className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors flex flex-wrap items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-sky-950/40 border-sky-500/80 text-slate-100'
                      : proc.suspicious
                      ? 'bg-rose-950/15 border-rose-900/50 text-slate-200 hover:border-rose-700/70'
                      : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-slate-500">{index > 0 ? '└─' : '●'}</span>
                    <span className="font-semibold">{proc.name}</span>
                    <span className="text-slate-500">PID {proc.pid}</span>
                  </div>
                  <div className="text-xs font-mono">
                    {proc.suspicious ? (
                      <span className="text-rose-400">Suspect</span>
                    ) : (
                      <span className="text-slate-500">Normal</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Process Inspector */}
          <div className="p-5 bg-[#080C12] space-y-3 text-xs font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400">
              <span>Détail du processus : <strong className="text-slate-100">{selectedProc.name}</strong></span>
              <span>Utilisateur : {selectedProc.user} · Intégrité : {selectedProc.integrity}</span>
            </div>
            <div>
              <div className="text-slate-500 mb-1">Ligne de commande complète :</div>
              <pre className="p-3 bg-[#0E1420] border border-slate-800 rounded-lg text-sky-200 whitespace-pre-wrap break-all leading-relaxed">
                {selectedProc.commandLine}
              </pre>
            </div>
            {selectedProc.network && (
              <div className="flex items-center gap-2 text-amber-300">
                <Network className="w-4 h-4 shrink-0" />
                <span>Activité réseau Sysmon : {selectedProc.network}</span>
              </div>
            )}
            <div className="text-slate-500 break-all">SHA-256 : {selectedProc.sha256}</div>
          </div>
        </div>

        {/* Base64 Decoder Workbench */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Code2 className="w-4 h-4 text-sky-400" />
              <span>Atelier de Décodage Base64 (PowerShell -enc)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setBase64Input(config.encodedPayload);
                setDecodeError('');
              }}
              className="text-xs text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
            >
              Charger le payload -enc de powershell.exe
            </button>
          </div>

          <textarea
            rows={3}
            maxLength={MAX_BASE64_LENGTH}
            value={base64Input}
            onChange={(e) => setBase64Input(e.target.value)}
            placeholder="Collez ici la chaîne Base64 extraite de powershell.exe..."
            className="w-full p-3 text-xs font-mono bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDecode}
              className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Décoder Base64
            </button>
            {decodeError && <span className="text-xs text-rose-400">{decodeError}</span>}
          </div>

          {decodedText && (
            <div className="p-3.5 bg-emerald-950/25 border border-emerald-800/60 rounded-lg space-y-1">
              <div className="text-xs font-medium text-emerald-300">Sortie décodée en clair :</div>
              <pre className="text-xs font-mono text-slate-100 whitespace-pre-wrap break-all leading-relaxed">
                {decodedText}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Right 5 columns: IOC Submission */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{config.alertTitle}</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        <div
          className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
            hostIsolated
              ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
              : 'bg-amber-950/25 border-amber-800/50 text-amber-200'
          }`}
        >
          {hostIsolated ? (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-semibold">
              {hostIsolated ? 'Confinement réseau actif' : 'Confinement requis : poste non isolé'}
            </div>
            <p className="mt-0.5 opacity-90">
              {hostIsolated
                ? 'WKSTN-FIN-042 est isolé du réseau tout en restant joignable pour la collecte forensique.'
                : 'Utilisez le bouton "Isoler l’hôte (EDR)" dans la console pour couper le beacon C2.'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`edr-${q.id}`} className="text-xs font-medium text-slate-300">
                  {q.label}
                </label>
                <button
                  type="button"
                  onClick={() => setShowHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="text-xs text-slate-400 hover:text-sky-400 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Indice
                </button>
              </div>
              <input
                id={`edr-${q.id}`}
                type="text"
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder={q.placeholder}
                className="w-full px-3.5 py-2 text-sm font-mono bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
              {showHints[q.id] && <p className="text-xs text-sky-300/90">{q.hint}</p>}
            </div>
          ))}
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-lg border text-sm flex items-start gap-2.5 ${
              feedback.kind === 'success'
                ? 'bg-emerald-950/35 border-emerald-800/60 text-emerald-200'
                : 'bg-rose-950/35 border-rose-800/60 text-rose-200'
            }`}
          >
            {feedback.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <LabSolutionPanel failedAttempts={failedAttempts} steps={solutionSteps} />

        <button
          type="submit"
          className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          Valider l’analyse EDR
        </button>
      </form>
    </div>
  );
};

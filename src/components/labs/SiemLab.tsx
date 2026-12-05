import React, { useState, useMemo } from 'react';
import { Search, Database, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { SiemLabConfig, SiemLogEntry } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface SiemLabProps {
  config: SiemLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const SiemLab: React.FC<SiemLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('ALL');
  const [selectedLog, setSelectedLog] = useState<SiemLogEntry | null>(config.logs[0] || null);
  const [selectedVerdict, setSelectedVerdict] = useState<string>(
    alreadyPassed && config.verdictOptions
      ? config.verdictOptions.find((v) => v.isCorrect)?.id || ''
      : ''
  );
  const [selectedMitre, setSelectedMitre] = useState<string[]>(
    alreadyPassed && config.mitreOptions
      ? config.mitreOptions.filter((m) => m.isCorrect).map((m) => m.id)
      : []
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Investigation SIEM validée avec succès.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const steps: LabSolutionStep[] = [];
    if (config.verdictOptions) {
      const correct = config.verdictOptions.find((v) => v.isCorrect);
      if (correct) {
        steps.push({
          label: 'Qualification de l’alerte SIEM',
          value: correct.label
        });
      }
    }
    if (config.mitreOptions) {
      const expected = config.mitreOptions.filter((m) => m.isCorrect);
      if (expected.length > 0) {
        steps.push({
          label: 'Techniques MITRE ATT&CK à sélectionner',
          value: expected.map((m) => `• ${m.name} (${m.tactic})`).join('\n')
        });
      }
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

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return config.logs.filter((log) => {
      if (severityFilter !== 'ALL' && log.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        log.host.toLowerCase().includes(q) ||
        log.eventId.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.srcIp.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    });
  }, [config.logs, query, severityFilter]);

  const toggleMitre = (id: string) => {
    setSelectedMitre((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (config.verdictOptions) {
      const correctVerdict = config.verdictOptions.find((v) => v.isCorrect);
      if (selectedVerdict !== correctVerdict?.id) {
        setFailedAttempts((n) => n + 1);
        setFeedback({
          kind: 'error',
          message:
            'Qualification de l’alerte erronée. Corrélez l’IP attaquante entre les événements 4625, 4624 et la création de règle mail.'
        });
        return;
      }
    }

    if (config.mitreOptions) {
      const expected = config.mitreOptions
        .filter((m) => m.isCorrect)
        .map((m) => m.id)
        .sort();
      const chosen = [...selectedMitre].sort();
      if (expected.length !== chosen.length || expected.some((id, i) => id !== chosen[i])) {
        setFailedAttempts((n) => n + 1);
        setFeedback({
          kind: 'error',
          message:
            'Cartographie MITRE ATT&CK inexacte. Relisez chaque événement critique (4769 RC4, 5140/7045 SMB ADMIN$, Sysmon-10 lsass.exe) et ne cochez que les 3 techniques prouvées.'
        });
        return;
      }
    }

    const wrongQuestions = config.questions.filter((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return !q.acceptedAnswers.some((acc) => acc.toLowerCase() === val);
    });

    if (wrongQuestions.length > 0) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `Preuve inexacte pour "${wrongQuestions[0].label}". Filtrez les événements dans le SIEM et vérifiez le JSON brut.`
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Corrélation SIEM et escalade validées. Précision opérationnelle conforme.'
    });
    onPass();
  };

  const severityLabel = (sev: SiemLogEntry['severity']) => {
    switch (sev) {
      case 'CRITICAL':
        return <span className="font-mono text-xs font-semibold text-rose-400">CRITIQUE</span>;
      case 'HIGH':
        return <span className="font-mono text-xs font-semibold text-amber-400">ÉLEVÉE</span>;
      case 'MEDIUM':
        return <span className="font-mono text-xs font-medium text-sky-400">MOYENNE</span>;
      default:
        return <span className="font-mono text-xs text-slate-400">INFO</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: SIEM Query & Log Explorer */}
      <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
            <Database className="w-4 h-4 text-sky-400" />
            <span>{config.consoleName}</span>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {filteredLogs.length} / {config.logs.length} événements
          </span>
        </div>

        {/* Search & Severity Filter Bar */}
        <div className="p-4 bg-[#0B0F17] border-b border-slate-800 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher dans les logs (ex: 4625, 4769, lsass, 103.149, t.mercier)..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm font-mono bg-[#111827] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'INFO'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-sky-600 text-white'
                    : 'bg-[#161E2E] text-slate-400 hover:text-slate-200'
                }`}
              >
                {sev === 'ALL' ? 'Toutes sévérités' : sev}
              </button>
            ))}
          </div>
        </div>

        {/* Log Table */}
        <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-800/80">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Aucun événement ne correspond à votre requête. Effacez le filtre pour réafficher les logs.
            </div>
          ) : (
            filteredLogs.map((log) => {
              const active = selectedLog?.id === log.id;
              return (
                <button
                  key={log.id}
                  type="button"
                  onClick={() => setSelectedLog(log)}
                  className={`w-full text-left px-4 py-3 transition-colors block ${
                    active ? 'bg-sky-950/35' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 font-mono">
                      <span className="text-slate-400 tabular-nums">{log.timestamp}</span>
                      <span className="text-slate-600">·</span>
                      {severityLabel(log.severity)}
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-200">ID {log.eventId}</span>
                    </div>
                    <span className="font-mono text-slate-400">{log.host}</span>
                  </div>
                  <div className="mt-1 text-xs font-mono text-slate-200 truncate">
                    [{log.action}] user={log.user} src_ip={log.srcIp} — {log.details}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Raw Event Inspector */}
        {selectedLog && (
          <div className="p-4 bg-[#080C12] border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Événement sélectionné — JSON brut</span>
              <span className="font-mono text-slate-300">
                {selectedLog.host} · Event {selectedLog.eventId}
              </span>
            </div>
            <pre className="text-xs font-mono text-sky-200/90 whitespace-pre-wrap break-all leading-relaxed">
              {selectedLog.raw}
            </pre>
          </div>
        )}
      </div>

      {/* Right 5 columns: Escalation Ticket & MITRE/Verdict */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{config.alertTitle}</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        {config.verdictOptions && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-200">Qualification de l’alerte</div>
            {config.verdictOptions.map((opt) => (
              <label
                key={opt.id}
                className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                  selectedVerdict === opt.id
                    ? 'bg-sky-950/30 border-sky-600/70 text-slate-100'
                    : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="siem-verdict"
                  checked={selectedVerdict === opt.id}
                  onChange={() => setSelectedVerdict(opt.id)}
                  className="mt-0.5 accent-sky-500"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}

        {config.mitreOptions && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-200">
              Cartographie MITRE ATT&amp;CK (sélectionnez les techniques prouvées dans les logs)
            </div>
            {config.mitreOptions.map((m) => {
              const checked = selectedMitre.includes(m.id);
              return (
                <label
                  key={m.id}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                    checked
                      ? 'bg-sky-950/30 border-sky-600/70 text-slate-100'
                      : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMitre(m.id)}
                    className="mt-0.5 accent-sky-500"
                  />
                  <div>
                    <div className="font-mono font-medium">{m.name}</div>
                    <div className="text-slate-400 mt-0.5">Tactique : {m.tactic}</div>
                  </div>
                </label>
              );
            })}
          </div>
        )}

        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`siem-${q.id}`} className="text-xs font-medium text-slate-300">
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
                id={`siem-${q.id}`}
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
          Soumettre l’investigation SIEM
        </button>
      </form>
    </div>
  );
};

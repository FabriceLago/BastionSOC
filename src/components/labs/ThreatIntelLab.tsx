import React, { useState, useMemo } from 'react';
import { Search, Globe, CheckCircle2, AlertTriangle, HelpCircle, ArrowUpRight, ShieldAlert } from 'lucide-react';
import { ThreatIntelLabConfig } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface ThreatIntelLabProps {
  config: ThreatIntelLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const ThreatIntelLab: React.FC<ThreatIntelLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [searchInput, setSearchInput] = useState(config.initialIndicator);
  const [activeKey, setActiveKey] = useState<string>(config.initialIndicator);
  const [visitedKeys, setVisitedKeys] = useState<string[]>([config.initialIndicator]);
  const [notFoundMsg, setNotFoundMsg] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Pivot Threat Intelligence et cartographie C2 déjà validés.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(
    () =>
      config.questions.map((q) => ({
        label: q.label,
        value: q.acceptedAnswers[0] || '',
        note: q.hint
      })),
    [config]
  );

  const inspectArtifact = (indicator: string) => {
    const cleaned = indicator.trim().toLowerCase();
    const matchedKey = Object.keys(config.artifacts).find((k) => k.toLowerCase() === cleaned);
    if (!matchedKey) {
      setNotFoundMsg(
        `Aucun résultat dans les bases VirusTotal / AbuseIPDB / Passive DNS pour "${indicator}". Utilisez les pivots découverts.`
      );
      return;
    }
    setNotFoundMsg('');
    setActiveKey(matchedKey);
    setSearchInput(matchedKey);
    setVisitedKeys((prev) => (prev.includes(matchedKey) ? prev : [...prev, matchedKey]));
  };

  const currentArtifact = config.artifacts[activeKey];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wrong = config.questions.filter((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return !q.acceptedAnswers.some((acc) => acc.toLowerCase() === val);
    });

    if (wrong.length > 0) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `Indicateur inexact pour "${wrong[0].label}". Pivotez sur l’IP C2 puis sur les domaines Passive DNS.`
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Cartographie Threat Intelligence complète : campagne ShadowLoader / FIN-COBALT neutralisée.'
    });
    onPass();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: Threat Intelligence Pivot Workbench */}
      <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
            <Globe className="w-4 h-4 text-sky-400" />
            <span>Console Threat Intel (VirusTotal · AbuseIPDB · Passive DNS · WHOIS)</span>
          </div>
          <span className="text-xs font-mono text-slate-400">{config.caseId}</span>
        </div>

        {/* Lookup Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            inspectArtifact(searchInput);
          }}
          className="p-4 bg-[#0B0F17] border-b border-slate-800 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Rechercher un hash SHA-1/256, une IP ou un domaine..."
              className="w-full pl-10 pr-4 py-2 text-xs font-mono bg-[#111827] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors whitespace-nowrap"
          >
            Enrichir IOC
          </button>
        </form>

        {/* Pivot Breadcrumb Trail */}
        <div className="px-5 py-2.5 bg-[#0D131F]/60 border-b border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Historique des pivots :</span>
          {visitedKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => inspectArtifact(k)}
              className={`font-mono px-2.5 py-1 rounded-md border transition-colors ${
                k === activeKey
                  ? 'bg-sky-950/50 border-sky-600 text-sky-200'
                  : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {k.length > 18 ? `${k.slice(0, 14)}…` : k}
            </button>
          ))}
        </div>

        <div className="p-5 space-y-5">
          {notFoundMsg && (
            <div className="p-3.5 bg-amber-950/25 border border-amber-800/60 rounded-lg text-xs text-amber-200">
              {notFoundMsg}
            </div>
          )}

          {currentArtifact && (
            <div className="space-y-5">
              <div className="p-4 bg-rose-950/20 border border-rose-800/60 rounded-lg space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-slate-300 break-all font-semibold">
                    {currentArtifact.indicator}
                  </span>
                  <span className="text-rose-400 font-semibold inline-flex items-center gap-1 shrink-0">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {currentArtifact.verdict}
                  </span>
                </div>
                <div className="text-xs text-slate-200">{currentArtifact.sourceSummary}</div>
              </div>

              <div className="border border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-800/80 bg-[#0B0F17]">
                    {currentArtifact.details.map((row) => (
                      <tr key={row.label}>
                        <td className="px-4 py-2.5 text-slate-400 w-44 whitespace-nowrap">
                          {row.label}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-slate-100 break-all">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300">
                  Pivots corrélés disponibles (cliquez pour pivoter) :
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentArtifact.pivots.map((piv) => (
                    <button
                      key={piv}
                      type="button"
                      onClick={() => inspectArtifact(piv)}
                      className="px-3.5 py-2 text-xs font-mono font-medium bg-[#0B0F17] hover:bg-slate-800 border border-sky-700/60 text-sky-300 rounded-lg inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{piv}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right 5 columns: Threat Intel Report */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Fiche de blocage Threat Intel</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`ti-${q.id}`} className="text-xs font-medium text-slate-300">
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
                id={`ti-${q.id}`}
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
          Valider la cartographie Threat Intel
        </button>
      </form>
    </div>
  );
};

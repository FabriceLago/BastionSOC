import React, { useState, useMemo } from 'react';
import { Search, Crosshair, Bookmark, CheckCircle2, AlertTriangle } from 'lucide-react';
import { THREAT_HUNT_SCENARIOS } from '../../data/advancedSocData';
import { LabSolutionPanel, LabSolutionStep } from '../labs/LabSolutionPanel';

interface ThreatHuntingViewProps {
  passedIds: string[];
  onPassHunt: (huntId: string) => void;
}

export const ThreatHuntingView: React.FC<ThreatHuntingViewProps> = ({
  passedIds,
  onPassHunt
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const scenario = THREAT_HUNT_SCENARIOS[selectedIdx];

  const [selectedHypothesis, setSelectedHypothesis] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [flaggedLogIds, setFlaggedLogIds] = useState<string[]>([]);
  const [hostAnswer, setHostAnswer] = useState('');
  const [indicatorAnswer, setIndicatorAnswer] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const correctHyp = scenario.hypotheses.find((h) => h.isCorrect);
    const maliciousLogs = scenario.logs.filter((l) => l.isMalicious);
    const steps: LabSolutionStep[] = [];
    if (correctHyp) {
      steps.push({
        label: 'Hypothèse MITRE ATT&CK à retenir',
        value: `${correctHyp.mitreId} — ${correctHyp.title}`,
        note: correctHyp.description
      });
    }
    if (maliciousLogs.length > 0) {
      steps.push({
        label: 'Événement(s) malveillant(s) à marquer comme preuve',
        value: maliciousLogs.slice(0, 3).map((l) => `• [${l.timestamp}] ${l.source} (${l.host}) — ${l.summary}`).join('\n')
      });
    }
    steps.push({
      label: 'Hôte ou rôle cloud compromis',
      value: scenario.expectedHost
    });
    steps.push({
      label: 'Indicateur malveillant principal (un des IOC acceptés)',
      value: scenario.expectedIndicators[0] || '',
      note: scenario.mentorDebrief
    });
    return steps;
  }, [scenario]);

  const selectScenario = (idx: number) => {
    setSelectedIdx(idx);
    setSelectedHypothesis('');
    setSearchQuery('');
    setSourceFilter('ALL');
    setFlaggedLogIds([]);
    setHostAnswer('');
    setIndicatorAnswer('');
    setFailedAttempts(0);
    setFeedback(null);
  };

  const sources = useMemo(
    () => ['ALL', ...Array.from(new Set(scenario.logs.map((l) => l.source)))],
    [scenario]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scenario.logs.filter((log) => {
      if (sourceFilter !== 'ALL' && log.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        log.host.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q) ||
        log.raw.toLowerCase().includes(q)
      );
    });
  }, [scenario, searchQuery, sourceFilter]);

  const toggleFlag = (logId: string) => {
    setFlaggedLogIds((prev) =>
      prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
    );
  };

  const handleSubmitHunt = () => {
    const hyp = scenario.hypotheses.find((h) => h.id === selectedHypothesis);
    const hypOk = Boolean(hyp?.isCorrect);
    const hostOk = hostAnswer.trim().toLowerCase() === scenario.expectedHost.toLowerCase();
    const indLower = indicatorAnswer.trim().toLowerCase();
    const indOk = scenario.expectedIndicators.some((exp) =>
      indLower.includes(exp.toLowerCase())
    );
    const maliciousFlagged = scenario.logs.some(
      (l) => l.isMalicious && flaggedLogIds.includes(l.id)
    );

    if (hypOk && hostOk && indOk && maliciousFlagged) {
      setFeedback({
        ok: true,
        text: scenario.mentorDebrief
      });
      onPassHunt(scenario.id);
    } else {
      setFailedAttempts((n) => n + 1);
      const issues: string[] = [];
      if (!hypOk) issues.push('sélectionnez la bonne hypothèse MITRE ATT&CK');
      if (!maliciousFlagged) issues.push('marquez au moins un événement suspect comme preuve dans le journal');
      if (!hostOk) issues.push('vérifiez le nom exact de l’hôte ou rôle compromis');
      if (!indOk) issues.push('renseignez l’IOC clé (domaine, IP, DLL ou ID de compte externe)');
      setFeedback({
        ok: false,
        text: `Chasse incomplète : ${issues.join(' · ')}.`
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Hunt Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {THREAT_HUNT_SCENARIOS.map((sc, idx) => {
          const active = idx === selectedIdx;
          const done = passedIds.includes(sc.id);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(idx)}
              className={`p-4 rounded-xl border text-left transition-colors ${
                active
                  ? 'bg-sky-950/35 border-sky-500/70'
                  : 'bg-[#111827] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-sky-400">{sc.difficulty} · {sc.timeframe}</span>
                {done && (
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Chasse réussie
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1.5">{sc.title}</div>
            </button>
          );
        })}
      </div>

      {/* Step 1: Hypothesis */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <div className="text-xs font-mono text-sky-400">Étape 1 · Hypothèse de chasse (Sans alerte SIEM)</div>
          <h2 className="text-lg font-bold text-slate-50 mt-1">{scenario.title}</h2>
          <p className="text-sm text-slate-300 mt-1 leading-relaxed">{scenario.brief}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {scenario.hypotheses.map((hyp) => {
            const active = selectedHypothesis === hyp.id;
            return (
              <button
                key={hyp.id}
                type="button"
                onClick={() => setSelectedHypothesis(hyp.id)}
                className={`p-4 rounded-lg border text-left transition-colors space-y-1.5 ${
                  active
                    ? 'bg-sky-950/40 border-sky-500'
                    : 'bg-[#0B0F17] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-mono text-sky-400">{hyp.mitreId}</div>
                <div className="text-xs sm:text-sm font-semibold text-slate-100">{hyp.title}</div>
                <div className="text-xs text-slate-400 leading-relaxed">{hyp.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Raw Telemetry Workbench */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer librement (hôte, domaine, processus, compte, 02:00...)"
              className="w-full bg-transparent text-xs font-mono text-slate-100 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {sources.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors ${
                  sourceFilter === src
                    ? 'bg-sky-600 text-white'
                    : 'bg-[#0B0F17] text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-800/80 max-h-96 overflow-y-auto">
          {filteredLogs.map((log) => {
            const flagged = flaggedLogIds.includes(log.id);
            return (
              <div
                key={log.id}
                className={`px-4 py-3 text-xs font-mono flex items-start justify-between gap-3 transition-colors ${
                  flagged ? 'bg-amber-950/25' : 'hover:bg-slate-800/30'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400 tabular-nums">
                    <span className="text-slate-300">{log.timestamp}</span>
                    <span className="text-sky-400">{log.source}</span>
                    <span>{log.host}</span>
                    <span>{log.user}</span>
                  </div>
                  <div className="text-slate-100 break-words">{log.summary}</div>
                  <div className="text-[11px] text-slate-500 break-all">{log.raw}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFlag(log.id)}
                  className={`px-2.5 py-1.5 rounded-md border text-[11px] inline-flex items-center gap-1 shrink-0 transition-colors ${
                    flagged
                      ? 'bg-amber-600 border-amber-500 text-white'
                      : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Bookmark className="w-3 h-3" />
                  {flagged ? 'Preuve marquée' : 'Marquer'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 3: Submit Findings */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono text-sky-400">Étape 3 · Conclusions de la chasse</div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {flaggedLogIds.length} preuve(s) marquée(s)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Hôte ou rôle cloud compromis
            </label>
            <input
              type="text"
              value={hostAnswer}
              onChange={(e) => setHostAnswer(e.target.value)}
              placeholder="ex: SRV-ERP-03 ou ProdDataReadRole"
              className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Indicateur malveillant principal (C2, DLL ou compte externe)
            </label>
            <input
              type="text"
              value={indicatorAnswer}
              onChange={(e) => setIndicatorAnswer(e.target.value)}
              placeholder="ex: sync-metrics-eu.info ou ID de compte externe"
              className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmitHunt}
          className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors"
        >
          <Crosshair className="w-4 h-4" />
          Valider mes conclusions de Threat Hunting
        </button>

        {feedback && (
          <div
            className={`p-4 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
              feedback.ok
                ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <LabSolutionPanel key={scenario.id} failedAttempts={failedAttempts} steps={solutionSteps} />
      </div>
    </div>
  );
};

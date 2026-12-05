import React, { useState, useMemo } from 'react';
import { Cloud, ShieldCheck, CheckCircle2, AlertTriangle, HelpCircle, Lock } from 'lucide-react';
import { CloudAuditLabConfig, CloudTrailEvent } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface CloudAuditLabProps {
  config: CloudAuditLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const CloudAuditLab: React.FC<CloudAuditLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [selectedEvent, setSelectedEvent] = useState<CloudTrailEvent>(config.events[0]);
  const [toggledControls, setToggledControls] = useState<string[]>(
    alreadyPassed
      ? config.remediationControls.filter((c) => c.required).map((c) => c.id)
      : []
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Audit CloudTrail et remédiation AWS IAM/S3 déjà validés.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const requiredCtrls = config.remediationControls.filter((c) => c.required);
    const keepCtrls = config.remediationControls.filter((c) => !c.required);
    const steps: LabSolutionStep[] = [];
    if (requiredCtrls.length > 0) {
      steps.push({
        label: 'Contrôles AWS IAM & S3 à appliquer dans la console de remédiation',
        value: requiredCtrls.map((c) => `• ${c.resource} → ${c.actionLabel}`).join('\n'),
        note:
          keepCtrls.length > 0
            ? `Ne pas toucher aux ressources légitimes : ${keepCtrls.map((c) => c.resource).join(', ')}.`
            : undefined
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

  const toggleControl = (id: string) => {
    setToggledControls((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const expected = config.remediationControls
      .filter((c) => c.required)
      .map((c) => c.id)
      .sort();
    const chosen = [...toggledControls].sort();

    if (expected.length !== chosen.length || expected.some((id, i) => id !== chosen[i])) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message:
          'Remédiation AWS incomplète ou erronée. Révoquez la clé compromise, supprimez le compte backdoor, verrouillez le bucket S3 public, mais ne coupez JAMAIS le rôle légitime de monitoring.'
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
        message: `Champ inexact : "${wrongQuestions[0].label}". Vérifiez le JSON brut des événements CloudTrail.`
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Incident Cloud AWS confiné et remédié. Cursus SOC L2 complété avec succès !'
    });
    onPass();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: CloudTrail Events & IAM/S3 Remediation */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
              <Cloud className="w-4 h-4 text-sky-400" />
              <span>AWS CloudTrail — {config.accountLabel}</span>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {config.events.length} appels API
            </span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {config.events.map((ev) => {
              const active = selectedEvent.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className={`w-full text-left px-4 py-3 transition-colors block ${
                    active ? 'bg-sky-950/35' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-400 tabular-nums">{ev.eventTime}</span>
                      <span className="text-slate-600">·</span>
                      <span className="font-semibold text-slate-100">{ev.eventName}</span>
                    </div>
                    <span
                      className={
                        ev.risk === 'CRITIQUE'
                          ? 'text-rose-400 font-semibold'
                          : ev.risk === 'SUSPECT'
                          ? 'text-amber-400 font-semibold'
                          : 'text-slate-400'
                      }
                    >
                      {ev.risk}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-mono text-slate-400">
                    user={ev.userIdentity} · ip={ev.sourceIPAddress} · region={ev.region}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 bg-[#080C12] border-t border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">
              Événement CloudTrail JSON — <span className="font-mono text-slate-200">{selectedEvent.eventName}</span>
            </div>
            <pre className="text-xs font-mono text-sky-200/90 whitespace-pre-wrap break-all leading-relaxed">
              {selectedEvent.rawJson}
            </pre>
          </div>
        </div>

        {/* Cloud Remediation Controls */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Lock className="w-4 h-4 text-sky-400" />
            <span>Console de Remédiation AWS IAM &amp; S3</span>
          </div>
          <div className="space-y-2.5">
            {config.remediationControls.map((ctrl) => {
              const applied = toggledControls.includes(ctrl.id);
              return (
                <div
                  key={ctrl.id}
                  className="p-3.5 bg-[#0B0F17] border border-slate-800 rounded-lg flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-mono font-semibold text-slate-100">
                      {ctrl.resource}
                    </div>
                    <div
                      className={`text-xs ${
                        applied ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      État : {applied ? ctrl.remediatedState : ctrl.currentState}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleControl(ctrl.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                      applied
                        ? 'bg-emerald-950/60 border border-emerald-700 text-emerald-200'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                    }`}
                  >
                    {applied && <ShieldCheck className="w-3.5 h-3.5" />}
                    {applied ? 'Annuler' : ctrl.actionLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 5 columns: L2 Cloud Report */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Rapport d’incident Cloud L2</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`cloud-${q.id}`} className="text-xs font-medium text-slate-300">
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
                id={`cloud-${q.id}`}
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
          Valider la remédiation Cloud
        </button>
      </form>
    </div>
  );
};

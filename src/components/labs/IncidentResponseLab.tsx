import React, { useState, useEffect, useMemo } from 'react';
import { Flame, Clock, RotateCcw, CheckCircle2, AlertTriangle, Server } from 'lucide-react';
import { IncidentResponseLabConfig, IrActionStep } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface IncidentResponseLabProps {
  config: IncidentResponseLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const IncidentResponseLab: React.FC<IncidentResponseLabProps> = ({
  config,
  alreadyPassed,
  onPass
}) => {
  const [completedOrders, setCompletedOrders] = useState<number[]>(
    alreadyPassed ? [1, 2, 3, 4, 5] : []
  );
  const [logEntries, setLogEntries] = useState<Array<{ kind: 'ok' | 'err'; text: string }>>(
    alreadyPassed
      ? [{ kind: 'ok', text: 'Playbook PICERL complet déjà validé sans erreur forensique.' }]
      : []
  );
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finalChoice, setFinalChoice] = useState<number | null>(
    alreadyPassed ? config.finalQuestion.correctIndex : null
  );
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Gestion de crise Ransomware L2 validée.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const orderedPlaybook = config.steps
      .filter((s) => !s.isTrap && typeof s.expectedOrder === 'number')
      .sort((a, b) => (a.expectedOrder ?? 99) - (b.expectedOrder ?? 99));

    const steps: LabSolutionStep[] = orderedPlaybook.map((s) => ({
      label: `Étape PICERL #${s.expectedOrder}`,
      value: s.label,
      note: s.successFeedback || s.description
    }));

    steps.push({
      label: 'Réponse attendue — Validation de clôture (Retex)',
      value: config.finalQuestion.options[config.finalQuestion.correctIndex] || '',
      note: config.finalQuestion.explanation
    });
    return steps;
  }, [config]);

  const allStepsDone = completedOrders.length === 5;

  useEffect(() => {
    if (allStepsDone || alreadyPassed) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [allStepsDone, alreadyPassed]);

  const formatClock = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleActionClick = (step: IrActionStep) => {
    if (allStepsDone) return;

    if (step.isTrap) {
      setFailedAttempts((n) => n + 1);
      setLogEntries((prev) => [
        { kind: 'err', text: `[ALERTE MAÎTRE DE STAGE] ${step.trapFeedback}` },
        ...prev
      ]);
      return;
    }

    const nextExpected = completedOrders.length + 1;
    if (step.expectedOrder !== nextExpected) {
      setFailedAttempts((n) => n + 1);
      setLogEntries((prev) => [
        {
          kind: 'err',
          text: `[ORDRE NON RESPECTÉ] Vous tentez l’étape #${step.expectedOrder} alors que l’étape #${nextExpected} doit être exécutée avant pour respecter PICERL et l’ordre de volatilité.`
        },
        ...prev
      ]);
      return;
    }

    setCompletedOrders((prev) => [...prev, step.expectedOrder!]);
    setLogEntries((prev) => [
      { kind: 'ok', text: `[ÉTAPE ${step.expectedOrder}/5 VALIDÉE] ${step.successFeedback}` },
      ...prev
    ]);
  };

  const handleReset = () => {
    setCompletedOrders([]);
    setLogEntries([]);
    setElapsedSec(0);
    setFinalChoice(null);
    setFeedback(null);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allStepsDone) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: 'Terminez d’abord les 5 étapes opérationnelles PICERL dans le bon ordre.'
      });
      return;
    }
    if (finalChoice !== config.finalQuestion.correctIndex) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `Réponse inexacte. ${config.finalQuestion.explanation}`
      });
      return;
    }
    setFeedback({
      kind: 'success',
      message: 'Incident critique maîtrisé de bout en bout. Validation SOC L2 confirmée.'
    });
    onPass();
  };

  const getAssetLiveStatus = (index: number) => {
    if (completedOrders.includes(5)) return { text: 'Restauré et sain', cls: 'text-emerald-400' };
    if (index === 0) {
      if (completedOrders.includes(2)) return { text: 'Isolé · RAM acquise', cls: 'text-sky-400' };
      if (completedOrders.includes(1)) return { text: 'Isolé via EDR', cls: 'text-amber-300' };
      return { text: 'Chiffrement actif (.lcrypt)', cls: 'text-rose-400' };
    }
    if (index === 1) {
      if (completedOrders.includes(1)) return { text: 'Protégé (propagation stoppée)', cls: 'text-emerald-400' };
      return { text: 'Exposé aux tentatives SMB', cls: 'text-amber-400' };
    }
    if (completedOrders.includes(4)) return { text: 'krbtgt roté · AD assaini', cls: 'text-emerald-400' };
    return { text: 'Compromission AD suspectée', cls: 'text-rose-400' };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: Crisis Room Playbook */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Flame className="w-4 h-4 text-rose-400" />
              <span>Cellule de Crise — {config.incidentId}</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-amber-300 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                Temps écoulé : {formatClock(elapsedSec)}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            </div>
          </div>

          {/* Live Asset Status Table */}
          <div className="p-4 bg-[#0B0F17] border-b border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {config.affectedAssets.map((asset, idx) => {
                const live = getAssetLiveStatus(idx);
                return (
                  <div
                    key={asset.host}
                    className="p-3 bg-[#111827] border border-slate-800 rounded-lg space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-100">
                      <Server className="w-3.5 h-3.5 text-slate-400" />
                      <span>{asset.host}</span>
                    </div>
                    <div className="text-xs text-slate-400">{asset.role}</div>
                    <div className={`text-xs font-medium pt-1 ${live.cls}`}>{live.text}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Playbook Deck */}
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Exécutez les 5 actions PICERL dans le bon ordre (attention aux 3 actions pièges)</span>
              <span className="font-mono text-sky-400 tabular-nums">
                {completedOrders.length} / 5 étapes
              </span>
            </div>

            <div className="space-y-2.5">
              {config.steps.map((step) => {
                const isDone = Boolean(step.expectedOrder && completedOrders.includes(step.expectedOrder));
                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={isDone || allStepsDone}
                    onClick={() => handleActionClick(step)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                      isDone
                        ? 'bg-emerald-950/25 border-emerald-800/60 text-emerald-100 cursor-default'
                        : 'bg-[#0B0F17] border-slate-800 hover:border-sky-600/70 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium">{step.label}</span>
                      {isDone && (
                        <span className="text-xs font-mono text-emerald-400 inline-flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Exécuté
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{step.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right 5 columns: Crisis Journal + Final Retex Validation */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Journal de conduite de crise</h3>
          <p className="text-xs text-slate-400">{config.scenarioBrief}</p>

          <div className="max-h-[230px] overflow-y-auto space-y-2 pt-2">
            {logEntries.length === 0 ? (
              <div className="p-3 bg-[#0B0F17] border border-slate-800 rounded-lg text-xs text-slate-400">
                En attente de votre première décision opérationnelle. Pensez à l’ordre Confinement -&gt; Volatilité RAM -&gt; Blocage IOC -&gt; Éradication AD -&gt; Recouvrement.
              </div>
            ) : (
              logEntries.map((entry, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-xs leading-relaxed ${
                    entry.kind === 'ok'
                      ? 'bg-emerald-950/25 border-emerald-800/60 text-emerald-200'
                      : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                  }`}
                >
                  {entry.text}
                </div>
              ))
            )}
          </div>
        </div>

        <form
          onSubmit={handleFinalSubmit}
          className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="text-sm font-semibold text-slate-100">Validation de clôture (Retex)</div>
          <p className="text-xs text-slate-300 leading-relaxed">{config.finalQuestion.prompt}</p>
          <div className="space-y-2">
            {config.finalQuestion.options.map((opt, idx) => (
              <label
                key={idx}
                className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                  finalChoice === idx
                    ? 'bg-sky-950/35 border-sky-600/70 text-slate-100'
                    : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="ir-final"
                  checked={finalChoice === idx}
                  onChange={() => setFinalChoice(idx)}
                  className="mt-0.5 accent-sky-500"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-lg border text-xs flex items-start gap-2 ${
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
            Clôturer l’incident L2
          </button>
        </form>
      </div>
    </div>
  );
};

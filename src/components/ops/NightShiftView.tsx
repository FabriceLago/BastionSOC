import React, { useState, useEffect, useMemo } from 'react';
import { Clock, ShieldAlert, CheckCircle2, AlertTriangle, Play, RotateCcw, FastForward } from 'lucide-react';
import { NIGHT_SHIFT_ALERTS } from '../../data/socOpsData';
import { NightShiftAlert } from '../../types/soc';
import { MentorBriefing } from '../MentorBriefing';

interface NightShiftViewProps {
  bestShiftScore: number | null;
  shiftsCompleted: number;
  onCompleteShift: (scorePercent: number) => void;
}

const SHIFT_DURATION_SEC = 300; // 5 minutes live shift

export const NightShiftView: React.FC<NightShiftViewProps> = ({
  bestShiftScore,
  shiftsCompleted,
  onCompleteShift
}) => {
  const [status, setStatus] = useState<'idle' | 'running' | 'finished'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [forcedUnlockedCount, setForcedUnlockedCount] = useState(1);
  const [selectedId, setSelectedId] = useState<string>(NIGHT_SHIFT_ALERTS[0].id);
  const [decisions, setDecisions] = useState<Record<string, NightShiftAlert['correctAction']>>({});

  useEffect(() => {
    if (status !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= SHIFT_DURATION_SEC) {
          setStatus('finished');
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const arrivedAlerts = useMemo(() => {
    return NIGHT_SHIFT_ALERTS.filter(
      (a, idx) => elapsedSec >= a.arrivalOffsetSec || idx < forcedUnlockedCount
    );
  }, [elapsedSec, forcedUnlockedCount]);

  const selectedAlert =
    arrivedAlerts.find((a) => a.id === selectedId) || arrivedAlerts[0] || NIGHT_SHIFT_ALERTS[0];

  const handleStart = () => {
    setStatus('running');
    setElapsedSec(0);
    setForcedUnlockedCount(2);
    setDecisions({});
    setSelectedId(NIGHT_SHIFT_ALERTS[0].id);
  };

  const finalizeShift = (currentDecisions: Record<string, NightShiftAlert['correctAction']>) => {
    const correct = NIGHT_SHIFT_ALERTS.filter(
      (a) => currentDecisions[a.id] === a.correctAction
    ).length;
    const scorePct = Math.round((correct / NIGHT_SHIFT_ALERTS.length) * 100);
    setStatus('finished');
    onCompleteShift(scorePct);
  };

  const handleDecision = (alertId: string, action: NightShiftAlert['correctAction']) => {
    if (status !== 'running') return;
    const updated = { ...decisions, [alertId]: action };
    setDecisions(updated);

    // Auto-advance to next untriaged arrived alert or pull next alert
    const nextUntriaged = arrivedAlerts.find((a) => !updated[a.id]);
    if (nextUntriaged) {
      setSelectedId(nextUntriaged.id);
    } else if (arrivedAlerts.length < NIGHT_SHIFT_ALERTS.length) {
      const nextIndex = arrivedAlerts.length;
      setForcedUnlockedCount(nextIndex + 1);
      setSelectedId(NIGHT_SHIFT_ALERTS[nextIndex].id);
    } else if (Object.keys(updated).length === NIGHT_SHIFT_ALERTS.length) {
      finalizeShift(updated);
    }
  };

  const formatTimer = (sec: number) => {
    const rem = Math.max(0, SHIFT_DURATION_SEC - sec);
    const m = String(Math.floor(rem / 60)).padStart(2, '0');
    const s = String(rem % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  if (status === 'idle') {
    return (
      <div className="space-y-6">
        <MentorBriefing
          title="Briefing Garde de Nuit (02h00 UTC)"
          message="Vous prenez la permanence seul sur le plateau SOC. 6 alertes vont tomber dans votre file avec un chrono SLA de 5 minutes. Méfiez-vous des faux positifs WAF, des scans Qualys autorisés et ne ratez AUCUN vrai positif critique (LOLBin, OAuth Phishing, CloudTrail StopLogging)."
          action={
            <button
              type="button"
              onClick={handleStart}
              className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Prendre la garde de nuit
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-400">Durée du shift simulé</div>
            <div className="text-2xl font-bold font-mono text-slate-100 mt-1 tabular-nums">05:00</div>
            <div className="text-xs text-slate-400 mt-1">6 tickets arrivant en flux continu</div>
          </div>
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-400">Gardes terminées</div>
            <div className="text-2xl font-bold font-mono text-sky-400 mt-1 tabular-nums">
              {shiftsCompleted}
            </div>
            <div className="text-xs text-slate-400 mt-1">Objectif de validation : 83%+</div>
          </div>
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-400">Meilleur score de garde</div>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-1 tabular-nums">
              {bestShiftScore !== null ? `${bestShiftScore}%` : '—'}
            </div>
            <div className="text-xs text-slate-400 mt-1">Zéro vrai positif critique manqué</div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'finished') {
    const correctCount = NIGHT_SHIFT_ALERTS.filter(
      (a) => decisions[a.id] === a.correctAction
    ).length;
    const scorePct = Math.round((correctCount / NIGHT_SHIFT_ALERTS.length) * 100);
    const missedCritical = NIGHT_SHIFT_ALERTS.filter(
      (a) => a.correctAction === 'escalate_l2' && decisions[a.id] !== 'escalate_l2'
    ).length;

    const actionText = (a?: NightShiftAlert['correctAction']) => {
      if (a === 'escalate_l2') return 'Escalade L2 (Vrai Positif)';
      if (a === 'close_bp') return 'Clôture Bénin Positif';
      if (a === 'close_fp') return 'Clôture Faux Positif';
      return 'Non traité (SLA dépassé)';
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111827] border border-slate-800 rounded-xl p-6">
          <div>
            <div className="text-xs text-slate-400">Fin de permanence · Rapport SLA</div>
            <h2 className="text-2xl font-bold text-slate-50 mt-1 tabular-nums">
              Score de garde : {scorePct}% ({correctCount}/{NIGHT_SHIFT_ALERTS.length})
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {missedCritical === 0
                ? 'Tous les vrais positifs critiques ont été escaladés à temps.'
                : `${missedCritical} incident(s) critique(s) manqué(s) — tolérance zéro en production.`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleStart}
            className="px-4 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Relancer une garde de nuit
          </button>
        </div>

        <MentorBriefing
          tone={scorePct >= 83 && missedCritical === 0 ? 'success' : 'warning'}
          title="Débriefing de fin de shift"
          message={
            scorePct >= 83 && missedCritical === 0
              ? 'Excellente tenue de poste. Vous avez filtré le bruit Qualys/WAF sans rater aucune compromission critique.'
              : 'Vous devez gagner en discipline sous pression. Relisez attentivement chaque ticket ci-dessous, en particulier la différence entre Bénin Positif (scan autorisé) et Vrai Positif critique.'
          }
        />

        <div className="space-y-3">
          {NIGHT_SHIFT_ALERTS.map((alert) => {
            const ok = decisions[alert.id] === alert.correctAction;
            return (
              <div
                key={alert.id}
                className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-300">
                    {alert.ticketCode} · {alert.sourceTool} · {alert.title}
                  </span>
                  <span className={ok ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                    {ok ? 'Décision exacte' : 'Erreur de triage'}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Votre choix : <span className="text-slate-200">{actionText(decisions[alert.id])}</span> · Attendu :{' '}
                  <span className="text-emerald-300">{actionText(alert.correctAction)}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">{alert.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Running Shift View
  const triagedCount = Object.keys(decisions).length;

  return (
    <div className="space-y-5">
      {/* Live SLA Toolbar */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <span className="text-amber-300 inline-flex items-center gap-1.5 font-semibold tabular-nums">
            <Clock className="w-4 h-4" />
            SLA restant : {formatTimer(elapsedSec)}
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-300 tabular-nums">
            File : {arrivedAlerts.length}/{NIGHT_SHIFT_ALERTS.length} alertes reçues
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-sky-400 tabular-nums">
            Traitées : {triagedCount}/{NIGHT_SHIFT_ALERTS.length}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {arrivedAlerts.length < NIGHT_SHIFT_ALERTS.length && (
            <button
              type="button"
              onClick={() => setForcedUnlockedCount((c) => Math.min(NIGHT_SHIFT_ALERTS.length, c + 1))}
              className="px-3 py-1.5 text-xs font-medium bg-[#0B0F17] hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" />
              Alerte suivante
            </button>
          )}
          <button
            type="button"
            onClick={() => finalizeShift(decisions)}
            className="px-3.5 py-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-md whitespace-nowrap"
          >
            Clôturer la garde
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 columns: Incoming Alert Queue */}
        <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#0D131F] border-b border-slate-800 text-xs font-semibold text-slate-300">
            File d’alertes SOC en direct
          </div>
          <div className="divide-y divide-slate-800/80">
            {arrivedAlerts.map((alert) => {
              const active = selectedAlert.id === alert.id;
              const decided = Boolean(decisions[alert.id]);
              return (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => setSelectedId(alert.id)}
                  className={`w-full text-left p-4 transition-colors block ${
                    active ? 'bg-sky-950/40' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-slate-300 font-semibold">
                      {alert.ticketCode} · {alert.sourceTool}
                    </span>
                    <span
                      className={
                        decided
                          ? 'text-emerald-400'
                          : alert.severity === 'CRITICAL'
                          ? 'text-rose-400 font-semibold'
                          : alert.severity === 'HIGH'
                          ? 'text-amber-400 font-semibold'
                          : 'text-sky-400'
                      }
                    >
                      {decided ? 'Traité' : alert.severity}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-slate-100 mt-1 line-clamp-2">
                    {alert.title}
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-1 truncate">
                    {alert.hostOrAccount}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 7 columns: Active Alert Investigation & Decision */}
        <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="space-y-1 pb-4 border-b border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
              <span>
                {selectedAlert.ticketCode} · Source : {selectedAlert.sourceTool} · SLA {selectedAlert.slaMinutes} min
              </span>
              <span
                className={
                  selectedAlert.severity === 'CRITICAL'
                    ? 'text-rose-400 font-semibold'
                    : selectedAlert.severity === 'HIGH'
                    ? 'text-amber-400 font-semibold'
                    : 'text-sky-400'
                }
              >
                Sévérité {selectedAlert.severity}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-50">{selectedAlert.title}</h3>
            <div className="text-xs font-mono text-slate-400">
              Actif / Compte : {selectedAlert.hostOrAccount} · IP : {selectedAlert.srcIp}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Télémétrie brute capturée</div>
            <pre className="p-4 bg-[#080C12] border border-slate-800 rounded-lg text-xs font-mono text-sky-200 whitespace-pre-wrap break-words leading-relaxed">
              {selectedAlert.rawEvidence}
            </pre>
          </div>

          <div className="p-4 bg-[#0B0F17] border border-slate-800 rounded-lg space-y-1">
            <div className="text-xs font-semibold text-slate-300">Contexte CMDB / RH / Threat Intel</div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {selectedAlert.contextNote}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="text-xs font-semibold text-slate-200">
              Décision de triage immédiate :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleDecision(selectedAlert.id, 'escalate_l2')}
                className={`p-3.5 rounded-lg border text-xs font-semibold transition-colors flex flex-col items-start gap-1.5 text-left ${
                  decisions[selectedAlert.id] === 'escalate_l2'
                    ? 'bg-rose-950/50 border-rose-500 text-rose-100'
                    : 'bg-[#0B0F17] border-slate-800 hover:border-rose-700 text-slate-200'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <span>Escalader L2 (Vrai Positif)</span>
              </button>

              <button
                type="button"
                onClick={() => handleDecision(selectedAlert.id, 'close_bp')}
                className={`p-3.5 rounded-lg border text-xs font-semibold transition-colors flex flex-col items-start gap-1.5 text-left ${
                  decisions[selectedAlert.id] === 'close_bp'
                    ? 'bg-amber-950/50 border-amber-500 text-amber-100'
                    : 'bg-[#0B0F17] border-slate-800 hover:border-amber-700 text-slate-200'
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Clôturer Bénin Positif</span>
              </button>

              <button
                type="button"
                onClick={() => handleDecision(selectedAlert.id, 'close_fp')}
                className={`p-3.5 rounded-lg border text-xs font-semibold transition-colors flex flex-col items-start gap-1.5 text-left ${
                  decisions[selectedAlert.id] === 'close_fp'
                    ? 'bg-emerald-950/50 border-emerald-500 text-emerald-100'
                    : 'bg-[#0B0F17] border-slate-800 hover:border-emerald-700 text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Clôturer Faux Positif</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

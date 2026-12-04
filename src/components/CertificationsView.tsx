import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Clock,
  Flag,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Shield
} from 'lucide-react';
import { CertificationTrack, CertProvider, CertAttemptRecord } from '../types/soc';
import { MentorBriefing } from './MentorBriefing';

interface CertificationsViewProps {
  tracks: CertificationTrack[];
  attempts: CertAttemptRecord[];
  onRecordAttempt: (record: CertAttemptRecord) => void;
}

const CERT_BANNER_IMG = '/src/assets/images/cert_blueprint_banner_1796333832826.jpg';

export const CertificationsView: React.FC<CertificationsViewProps> = ({
  tracks,
  attempts,
  onRecordAttempt
}) => {
  const [providerFilter, setProviderFilter] = useState<'Tous' | CertProvider>('Tous');
  const [activeTrack, setActiveTrack] = useState<CertificationTrack | null>(null);
  const [mode, setMode] = useState<'entrainement' | 'examen'>('examen');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [remainingSec, setRemainingSec] = useState(0);
  const [bannerError, setBannerError] = useState(false);

  const filteredTracks = useMemo(() => {
    if (providerFilter === 'Tous') return tracks;
    return tracks.filter((t) => t.provider === providerFilter);
  }, [tracks, providerFilter]);

  const startSession = (track: CertificationTrack, chosenMode: 'entrainement' | 'examen') => {
    setActiveTrack(track);
    setMode(chosenMode);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged([]);
    setFinished(false);
    setRemainingSec(track.questions.length * 90);
  };

  const finishExam = (track: CertificationTrack, currentAnswers: Record<string, number>, currentMode: 'entrainement' | 'examen') => {
    const correctCount = track.questions.filter((q) => currentAnswers[q.id] === q.correctIndex).length;
    const missedQuestionIds = track.questions
      .filter((q) => currentAnswers[q.id] !== q.correctIndex)
      .map((q) => q.id);
    const scorePercent = Math.round((correctCount / track.questions.length) * 100);
    const passed = scorePercent >= track.passingScorePercent;

    setFinished(true);
    onRecordAttempt({
      certId: track.id,
      date: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      mode: currentMode,
      scorePercent,
      passed,
      correctCount,
      totalCount: track.questions.length,
      missedQuestionIds
    });
  };

  useEffect(() => {
    if (!activeTrack || finished || mode !== 'examen') return;
    if (remainingSec <= 0) {
      finishExam(activeTrack, answers, mode);
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTrack, finished, mode, remainingSec]);

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const bestScoreFor = (certId: string) => {
    const relevant = attempts.filter((a) => a.certId === certId);
    if (relevant.length === 0) return null;
    return Math.max(...relevant.map((a) => a.scorePercent));
  };

  // Active Exam Runner View
  if (activeTrack) {
    const currentQ = activeTrack.questions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const chosenForCurrent = answers[currentQ.id];
    const showImmediateFeedback = mode === 'entrainement' && chosenForCurrent !== undefined;

    if (finished) {
      const correctCount = activeTrack.questions.filter(
        (q) => answers[q.id] === q.correctIndex
      ).length;
      const scorePercent = Math.round((correctCount / activeTrack.questions.length) * 100);
      const passed = scorePercent >= activeTrack.passingScorePercent;

      // Domain breakdown
      const domainStats = activeTrack.domains.map((dom) => {
        const qs = activeTrack.questions.filter((q) => q.domain === dom);
        const ok = qs.filter((q) => answers[q.id] === q.correctIndex).length;
        return {
          domain: dom,
          ok,
          total: qs.length,
          pct: qs.length > 0 ? Math.round((ok / qs.length) * 100) : 0
        };
      });

      return (
        <div className="space-y-8 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <button
                type="button"
                onClick={() => setActiveTrack(null)}
                className="text-xs text-slate-400 hover:text-sky-400 inline-flex items-center gap-1.5 mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Retour aux certifications
              </button>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">
                Résultats — {activeTrack.code} ({activeTrack.title})
              </h1>
            </div>
            <button
              type="button"
              onClick={() => startSession(activeTrack, mode)}
              className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Repasser l’examen
            </button>
          </div>

          {/* Verdict Score Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-400">Score obtenu</div>
              <div
                className={`text-3xl font-bold font-mono tabular-nums mt-1 ${
                  passed ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {scorePercent}%
              </div>
              <div className="text-xs text-slate-400 mt-1 tabular-nums">
                {correctCount} / {activeTrack.questions.length} bonnes réponses
              </div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-400">Seuil officiel requis</div>
              <div className="text-3xl font-bold font-mono tabular-nums text-slate-100 mt-1">
                {activeTrack.passingScorePercent}%
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Mode : {mode === 'examen' ? 'Examen blanc chronométré' : 'Entraînement guidé'}
              </div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <div className="text-xs text-slate-400">Verdict d’admissibilité</div>
              <div
                className={`text-xl font-bold mt-2 inline-flex items-center gap-2 ${
                  passed ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {passed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    ADMIS
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5" />
                    AJOURNÉ
                  </>
                )}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {passed
                  ? 'Prêt pour l’examen officiel'
                  : 'Révision ciblée requise sur les domaines faibles'}
              </div>
            </div>
          </div>

          <MentorBriefing
            tone={passed ? 'success' : 'warning'}
            title={`Débriefing ${activeTrack.code}`}
            message={
              passed
                ? `Résultat solide sur ${activeTrack.code} (${scorePercent}%). Repassez quand même les questions où vous avez hésité pour garantir une marge de sécurité le jour de l’examen officiel.`
                : `Score insuffisant (${scorePercent}% contre ${activeTrack.passingScorePercent}% requis). Ne réservez pas encore votre voucher : étudiez chaque correction ci-dessous et relancez le mode examen blanc jusqu’à dépasser 85%.`
            }
          />

          {/* Score by Domain */}
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-100">Performance par domaine officiel</h2>
            <div className="space-y-3">
              {domainStats.map((d) => (
                <div key={d.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{d.domain}</span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {d.ok}/{d.total} ({d.pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#0B0F17] rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full ${
                        d.pct >= activeTrack.passingScorePercent ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Full Question-by-Question Review */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-100">Correction détaillée</h2>
            {activeTrack.questions.map((q, idx) => {
              const userAns = answers[q.id];
              const ok = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">
                      Question {idx + 1} · {q.domain} · {q.difficulty}
                    </span>
                    <span className={ok ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                      {ok ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  {q.scenario && (
                    <p className="text-xs text-slate-400 bg-[#0B0F17] p-3 rounded-lg border border-slate-800">
                      Contexte : {q.scenario}
                    </p>
                  )}
                  <p className="text-sm font-medium text-slate-100">{q.prompt}</p>
                  <div className="text-xs space-y-1">
                    <div className="text-slate-400">
                      Votre réponse :{' '}
                      <span className={ok ? 'text-emerald-300' : 'text-rose-300'}>
                        {userAns !== undefined ? q.options[userAns] : 'Aucune réponse'}
                      </span>
                    </div>
                    {!ok && (
                      <div className="text-emerald-300">
                        Bonne réponse : {q.options[q.correctIndex]}
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-[#0B0F17] border border-slate-800 rounded-lg text-xs text-slate-300 leading-relaxed">
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Exam Top Strip */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setActiveTrack(null)}
              className="text-xs text-slate-400 hover:text-sky-400 inline-flex items-center gap-1.5 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Quitter la session
            </button>
            <div className="text-base font-bold text-slate-50">
              {activeTrack.code} — {activeTrack.title}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {mode === 'examen' ? 'Mode Examen Blanc Chronométré' : 'Mode Entraînement (Correction immédiate)'} · Seuil {activeTrack.passingScorePercent}%
            </div>
          </div>

          <div className="flex items-center gap-4">
            {mode === 'examen' && (
              <div className="px-3.5 py-2 bg-[#0B0F17] border border-slate-800 rounded-lg font-mono text-sm text-amber-300 inline-flex items-center gap-2 tabular-nums">
                <Clock className="w-4 h-4" />
                {formatTimer(remainingSec)}
              </div>
            )}
            <button
              type="button"
              onClick={() => finishExam(activeTrack, answers, mode)}
              className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors whitespace-nowrap"
            >
              Terminer et corriger ({answeredCount}/{activeTrack.questions.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Card */}
          <div className="lg:col-span-8 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="text-xs text-slate-400">
                Question <strong className="text-slate-100 tabular-nums">{currentIndex + 1}</strong> sur{' '}
                <span className="tabular-nums">{activeTrack.questions.length}</span> · {currentQ.domain} · {currentQ.difficulty}
              </div>
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) =>
                    prev.includes(currentQ.id)
                      ? prev.filter((id) => id !== currentQ.id)
                      : [...prev, currentQ.id]
                  )
                }
                className={`text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  flagged.includes(currentQ.id)
                    ? 'text-amber-400 font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged.includes(currentQ.id) ? 'Marquée à revoir' : 'Marquer à revoir'}
              </button>
            </div>

            {currentQ.scenario && (
              <div className="p-4 bg-[#0B0F17] border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-300 leading-relaxed">
                <span className="font-semibold text-sky-400">Mise en situation : </span>
                {currentQ.scenario}
              </div>
            )}

            <h2 className="text-lg font-semibold text-slate-50 leading-snug">{currentQ.prompt}</h2>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isSelected = chosenForCurrent === idx;
                let cls = 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700';

                if (showImmediateFeedback) {
                  if (idx === currentQ.correctIndex) {
                    cls = 'bg-emerald-950/35 border-emerald-700 text-emerald-100';
                  } else if (isSelected && idx !== currentQ.correctIndex) {
                    cls = 'bg-rose-950/35 border-rose-700 text-rose-200';
                  }
                } else if (isSelected) {
                  cls = 'bg-sky-950/35 border-sky-500 text-slate-50';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                    className={`w-full text-left p-4 rounded-lg border text-sm transition-colors flex items-start gap-3 ${cls}`}
                  >
                    <span className="font-mono text-xs text-slate-400 mt-0.5 shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            {showImmediateFeedback && (
              <div
                className={`p-4 rounded-lg border text-xs sm:text-sm leading-relaxed ${
                  chosenForCurrent === currentQ.correctIndex
                    ? 'bg-emerald-950/25 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/25 border-rose-800/60 text-rose-200'
                }`}
              >
                <strong className="font-semibold">
                  {chosenForCurrent === currentQ.correctIndex
                    ? 'Bonne réponse : '
                    : 'Explication du Maître de Stage : '}
                </strong>
                {currentQ.explanation}
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2 text-xs font-medium bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Précédente
              </button>

              {currentIndex < activeTrack.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(activeTrack.questions.length - 1, i + 1))
                  }
                  className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Suivante
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishExam(activeTrack, answers, mode)}
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg whitespace-nowrap"
                >
                  Soumettre l’examen blanc
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator Sidebar */}
          <aside className="lg:col-span-4 bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="text-sm font-semibold text-slate-100">Grille des questions</div>
            <div className="grid grid-cols-4 gap-2">
              {activeTrack.questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[q.id] !== undefined;
                const isFlagged = flagged.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-lg font-mono text-xs font-semibold border transition-colors relative tabular-nums ${
                      isCurrent
                        ? 'bg-sky-600 border-sky-400 text-white'
                        : isAnswered
                        ? 'bg-slate-800 border-slate-600 text-slate-100'
                        : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span
                        aria-label="Marquée"
                        className="absolute top-1 right-1 text-[10px] text-amber-400"
                      >
                        ★
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Répondues</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {answeredCount} / {activeTrack.questions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>À revoir (★)</span>
                <span className="font-mono text-amber-300 tabular-nums">{flagged.length}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Catalog View
  return (
    <div className="space-y-8">
      {/* Banner Header */}
      <section className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#111827]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
            <div className="text-xs font-medium text-sky-400">
              Centre d’Examens Blancs · Cybersécurité &amp; Cloud
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-50 leading-tight">
              Préparez vos certifications officielles en conditions d’examen.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              Entraînez-vous avec correction immédiate ou lancez un examen blanc chronométré sur
              CompTIA A+, SC-900, CompTIA Security+, CEH (EC-Council), OSCP (OffSec), CISSP (ISC2),
              ISO 27001 Lead Implementer / Auditor (PECB), AWS Solutions Architect (Associate/Pro),
              Azure Fundamentals AZ-900, Azure Solutions Architect AZ-305, AWS Cloud Practitioner et Google Cloud Digital Leader.
            </p>
          </div>
          <div className="lg:col-span-5 relative min-h-[210px] bg-[#0B0F17]">
            {!bannerError ? (
              <img
                src={CERT_BANNER_IMG}
                alt="Architecture Cloud et sécurité Zero Trust pour les certifications"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8">
                <Shield className="w-12 h-12 text-sky-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#111827] via-transparent to-transparent hidden lg:block" />
          </div>
        </div>
      </section>

      {/* Provider Segmented Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-lg">
          {(['Tous', 'Microsoft', 'AWS', 'CompTIA', 'Google Cloud', 'OffSec', 'EC-Council', 'ISC2', 'PECB'] as const).map((prov) => (
            <button
              key={prov}
              type="button"
              onClick={() => setProviderFilter(prov)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                providerFilter === prov
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {prov}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400 tabular-nums">
          {filteredTracks.length} examens disponibles
        </div>
      </div>

      {/* Certification Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredTracks.map((track) => {
          const best = bestScoreFor(track.id);
          const bestPassed = best !== null && best >= track.passingScorePercent;

          return (
            <article
              key={track.id}
              className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-sky-400">{track.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{track.provider}</span>
                    <span aria-hidden="true">·</span>
                    <span>{track.level}</span>
                  </div>
                  <span className="font-mono tabular-nums">
                    Seuil {track.passingScorePercent}%
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-50">{track.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{track.description}</p>

                <div className="text-xs text-slate-400 pt-1">
                  Domaines : {track.domains.join(' · ')}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 tabular-nums">
                    {track.questions.length} questions scénarisées · Durée officielle{' '}
                    {track.examDurationMinutes >= 600
                      ? `${Math.floor(track.examDurationMinutes / 60)}h${String(track.examDurationMinutes % 60).padStart(2, '0')}`
                      : `${track.examDurationMinutes} min`}
                  </span>
                  {best !== null && (
                    <span
                      className={`font-mono font-semibold tabular-nums inline-flex items-center gap-1 ${
                        bestPassed ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      Meilleur : {best}%
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startSession(track, 'examen')}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors whitespace-nowrap"
                  >
                    Examen blanc chronométré
                  </button>
                  <button
                    type="button"
                    onClick={() => startSession(track, 'entrainement')}
                    className="flex-1 px-4 py-2.5 text-xs font-medium bg-[#0B0F17] hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Mode entraînement
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

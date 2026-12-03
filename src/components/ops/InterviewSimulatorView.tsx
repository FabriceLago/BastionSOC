import React, { useState, useEffect } from 'react';
import { Briefcase, Clock, Play, RotateCcw, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { INTERVIEW_QUESTIONS } from '../../data/socOpsData';
import { MentorBriefing } from '../MentorBriefing';

interface InterviewSimulatorViewProps {
  bestScore: number | null;
  interviewsCompleted: number;
  onCompleteInterview: (scorePercent: number) => void;
}

export const InterviewSimulatorView: React.FC<InterviewSimulatorViewProps> = ({
  bestScore,
  interviewsCompleted,
  onCompleteInterview
}) => {
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'SOC L1' | 'SOC L2'>('ALL');
  const [state, setState] = useState<'idle' | 'active' | 'done'>('idle');
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(60);

  const activeQuestions =
    roleFilter === 'ALL'
      ? INTERVIEW_QUESTIONS
      : INTERVIEW_QUESTIONS.filter((q) => q.roleLevel === roleFilter);

  const currentQ = activeQuestions[qIndex] || activeQuestions[0];

  useEffect(() => {
    if (state !== 'active') return;
    if (timeLeft <= 0) {
      handleNext(answers);
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, timeLeft, qIndex]);

  const startInterview = () => {
    setState('active');
    setQIndex(0);
    setAnswers({});
    setTimeLeft(activeQuestions[0]?.timeLimitSec || 60);
  };

  const handleNext = (currentAnswers: Record<string, number>) => {
    if (qIndex < activeQuestions.length - 1) {
      const nextIdx = qIndex + 1;
      setQIndex(nextIdx);
      setTimeLeft(activeQuestions[nextIdx].timeLimitSec);
    } else {
      const ok = activeQuestions.filter((q) => currentAnswers[q.id] === q.correctIndex).length;
      const pct = Math.round((ok / activeQuestions.length) * 100);
      setState('done');
      onCompleteInterview(pct);
    }
  };

  if (state === 'idle') {
    return (
      <div className="space-y-6">
        <MentorBriefing
          title="Simulation d’entretien technique de recrutement"
          message="Un responsable SOC ne recrute pas un diplôme, il recrute des réflexes sous pression. Chaque question est chronométrée (60 à 75 secondes) et contient un piège classique d’entretien technique L1 ou L2."
          action={
            <button
              type="button"
              onClick={startInterview}
              className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Démarrer l’entretien
            </button>
          }
        />

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-100">Cibler le poste visé</div>
            <div className="text-xs text-slate-400">
              {activeQuestions.length} mises en situation sélectionnées · Entretiens passés :{' '}
              <span className="font-mono text-slate-200 tabular-nums">{interviewsCompleted}</span> · Meilleur score :{' '}
              <span className="font-mono text-emerald-400 tabular-nums">
                {bestScore !== null ? `${bestScore}%` : '—'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
            {(['ALL', 'SOC L1', 'SOC L2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setRoleFilter(lvl)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  roleFilter === lvl ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl === 'ALL' ? 'Complet (L1 + L2)' : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state === 'done') {
    const correctCount = activeQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    const scorePct = Math.round((correctCount / activeQuestions.length) * 100);
    const hired = scorePct >= 75;

    return (
      <div className="space-y-6">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">Compte-rendu du jury technique</div>
            <h2 className="text-2xl font-bold text-slate-50 mt-1 tabular-nums">
              Note technique : {scorePct}% ({correctCount}/{activeQuestions.length}) —{' '}
              <span className={hired ? 'text-emerald-400' : 'text-rose-400'}>
                {hired ? 'Profil retenu' : 'Recalé — à consolider'}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setState('idle')}
            className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Nouvel entretien
          </button>
        </div>

        <div className="space-y-4">
          {activeQuestions.map((q, idx) => {
            const userIdx = answers[q.id];
            const ok = userIdx === q.correctIndex;
            return (
              <div
                key={q.id}
                className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">
                    Question {idx + 1} · {q.roleLevel} · {q.category}
                  </span>
                  <span className={ok ? 'text-emerald-400 font-semibold inline-flex items-center gap-1' : 'text-rose-400 font-semibold inline-flex items-center gap-1'}>
                    {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                    {ok ? 'Convaincant' : 'Insuffisant'}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-100">{q.question}</p>
                <div className="text-xs text-slate-400">
                  Votre réponse :{' '}
                  <span className={ok ? 'text-emerald-300' : 'text-rose-300'}>
                    {userIdx !== undefined ? q.options[userIdx] : 'Temps écoulé'}
                  </span>
                </div>
                {!ok && (
                  <div className="text-xs text-emerald-300">
                    Réponse attendue : {q.options[q.correctIndex]}
                  </div>
                )}
                <div className="p-3 bg-[#0B0F17] border border-slate-800 rounded-lg text-xs text-slate-300 leading-relaxed">
                  <strong className="text-sky-300">Grille recruteur : </strong>
                  {q.recruiterRubric}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const chosen = answers[currentQ.id];

  return (
    <div className="max-w-4xl mx-auto bg-[#111827] border border-slate-800 rounded-xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Briefcase className="w-4 h-4 text-sky-400" />
          <span>
            Question <strong className="text-slate-100 tabular-nums">{qIndex + 1}</strong>/{activeQuestions.length} ·{' '}
            {currentQ.roleLevel} · {currentQ.category}
          </span>
        </div>
        <div
          className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold inline-flex items-center gap-1.5 tabular-nums ${
            timeLeft <= 15
              ? 'bg-rose-950/40 border-rose-700 text-rose-300'
              : 'bg-[#0B0F17] border-slate-800 text-amber-300'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          {timeLeft}s restantes
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-slate-50 leading-snug">
          {currentQ.question}
        </h2>
        <div className="p-3.5 bg-[#0B0F17] border border-slate-800 rounded-lg text-xs text-amber-200/90">
          <strong className="text-amber-300">Point d’attention du jury : </strong>
          {currentQ.followUpTrap}
        </div>
      </div>

      <div className="space-y-2.5">
        {currentQ.options.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
            className={`w-full text-left p-4 rounded-lg border text-sm transition-colors flex items-start gap-3 ${
              chosen === idx
                ? 'bg-sky-950/40 border-sky-500 text-slate-50'
                : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span className="font-mono text-xs text-slate-400 mt-0.5 shrink-0">
              {String.fromCharCode(65 + idx)}.
            </span>
            <span className="leading-relaxed">{opt}</span>
          </button>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={chosen === undefined}
          onClick={() => handleNext(answers)}
          className={`px-5 py-2.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            chosen !== undefined
              ? 'bg-sky-600 hover:bg-sky-500 text-white'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {qIndex < activeQuestions.length - 1 ? 'Question suivante' : 'Terminer l’entretien'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

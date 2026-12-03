import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, Terminal, Lock, RotateCcw } from 'lucide-react';
import { SocModule } from '../types/soc';
import { MentorBriefing } from './MentorBriefing';

interface CourseViewProps {
  module: SocModule;
  coursePassed: boolean;
  bestQuizScore: number;
  onPassCourse: (scorePercent: number) => void;
  onBackToCurriculum: () => void;
  onGoToLab: () => void;
}

export const CourseView: React.FC<CourseViewProps> = ({
  module,
  coursePassed,
  bestQuizScore,
  onPassCourse,
  onBackToCurriculum,
  onGoToLab
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);

  const allAnswered = module.theoryQuiz.every((q) => selectedAnswers[q.id] !== undefined);

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;

    const correctCount = module.theoryQuiz.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex
    ).length;
    const scorePct = Math.round((correctCount / module.theoryQuiz.length) * 100);
    setLastScore(scorePct);
    setSubmitted(true);

    if (scorePct >= module.passScorePercent) {
      onPassCourse(scorePct);
    }
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setLastScore(null);
  };

  const passedNow = lastScore !== null && lastScore >= module.passScorePercent;
  const modNum = String(module.number).padStart(2, '0');

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <button
            type="button"
            onClick={onBackToCurriculum}
            className="text-xs text-slate-400 hover:text-sky-400 inline-flex items-center gap-1.5 mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour au parcours SOC
          </button>
          <div className="text-xs text-slate-400">
            Module {modNum} · {module.phase} · {module.durationMinutes} min · Seuil de réussite {module.passScorePercent}%
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
            {module.title}
          </h1>
        </div>

        <button
          type="button"
          disabled={!coursePassed}
          onClick={onGoToLab}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            coursePassed
              ? 'bg-sky-600 hover:bg-sky-500 text-white'
              : 'bg-[#111827] text-slate-500 border border-slate-800 cursor-not-allowed'
          }`}
        >
          {coursePassed ? <Terminal className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          {coursePassed ? 'Accéder au Labo pratique' : 'Labo verrouillé (validez le contrôle)'}
        </button>
      </div>

      {/* Mentor Briefing */}
      <MentorBriefing title={`Briefing Module ${modNum}`} message={module.mentorIntro} />

      {/* Intuitive Structured Course Sections */}
      <div className="space-y-6">
        {module.sections.map((section) => (
          <section
            key={section.id}
            className="bg-[#111827] border border-slate-800 rounded-xl p-6 sm:p-7 space-y-5"
          >
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-slate-50">{section.title}</h2>
              <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-3xl">
                {section.summary}
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-200">
              {section.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-sky-400 mt-1 shrink-0">0{i + 1}.</span>
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>

            {section.referenceTable && (
              <div className="overflow-x-auto border border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800">
                    <tr>
                      {section.referenceTable.headers.map((h) => (
                        <th key={h} className="px-4 py-2.5 font-medium whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-[#0B0F17]">
                    {section.referenceTable.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-2.5 ${
                              cIdx === 0
                                ? 'font-mono font-semibold text-sky-300 whitespace-nowrap'
                                : 'text-slate-300'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section.codeOrLogExample && (
              <div className="bg-[#080C12] border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-2 bg-[#0D131F] border-b border-slate-800 text-xs font-mono text-slate-400">
                  {section.codeOrLogExample.label}
                </div>
                <pre className="p-4 text-xs font-mono text-sky-200/95 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {section.codeOrLogExample.content}
                </pre>
              </div>
            )}

            <div className="p-4 bg-amber-950/20 border border-amber-800/50 rounded-lg text-xs sm:text-sm text-amber-200 leading-relaxed">
              <strong className="font-semibold text-amber-300">Note terrain du Maître de Stage : </strong>
              {section.mentorWarning}
            </div>
          </section>
        ))}
      </div>

      {/* Strict Theory Checkpoint Gate */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-50">
              Contrôle théorique obligatoire (Débloque le Labo {modNum})
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Score minimum requis : <span className="font-mono text-slate-200">{module.passScorePercent}%</span>.
              {coursePassed && (
                <span className="text-emerald-400 ml-2">
                  Validé (Meilleur score : {bestQuizScore}%)
                </span>
              )}
            </p>
          </div>
          {submitted && (
            <button
              type="button"
              onClick={handleRetryQuiz}
              className="px-3.5 py-2 text-xs font-medium text-slate-300 bg-[#0B0F17] hover:bg-slate-800 border border-slate-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retenter le contrôle
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitQuiz} className="space-y-6">
          {module.theoryQuiz.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = submitted && chosen === q.correctIndex;
            const isWrong = submitted && chosen !== undefined && chosen !== q.correctIndex;

            return (
              <div key={q.id} className="space-y-3 pb-5 border-b border-slate-800/70 last:border-b-0 last:pb-0">
                <div className="text-sm sm:text-[15px] font-medium text-slate-100 leading-relaxed">
                  <span className="font-mono text-sky-400 mr-2">Q{qIdx + 1}.</span>
                  {q.prompt}
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    let optionStyle =
                      'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700';

                    if (submitted) {
                      if (optIdx === q.correctIndex) {
                        optionStyle = 'bg-emerald-950/30 border-emerald-700/80 text-emerald-100';
                      } else if (isSelected && optIdx !== q.correctIndex) {
                        optionStyle = 'bg-rose-950/30 border-rose-700/80 text-rose-200';
                      }
                    } else if (isSelected) {
                      optionStyle = 'bg-sky-950/35 border-sky-500 text-slate-50';
                    }

                    return (
                      <label
                        key={optIdx}
                        className={`flex items-start gap-3 p-3.5 rounded-lg border text-sm cursor-pointer transition-colors ${optionStyle}`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          disabled={submitted}
                          checked={isSelected}
                          onChange={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className="mt-1 accent-sky-500"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                      isCorrect
                        ? 'bg-emerald-950/25 border-emerald-800/60 text-emerald-200'
                        : isWrong
                        ? 'bg-rose-950/25 border-rose-800/60 text-rose-200'
                        : 'bg-[#0B0F17] border-slate-800 text-slate-300'
                    }`}
                  >
                    <strong className="font-semibold">
                      {isCorrect ? 'Exact : ' : 'Correction du Maître de Stage : '}
                    </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {submitted && lastScore !== null && (
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                passedNow
                  ? 'bg-emerald-950/30 border-emerald-700/70 text-emerald-100'
                  : 'bg-rose-950/30 border-rose-700/70 text-rose-100'
              }`}
            >
              <div className="flex items-start gap-3">
                {passedNow ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5 text-sm">
                  <div className="font-semibold tabular-nums">
                    Score obtenu : {lastScore}% (Seuil requis : {module.passScorePercent}%)
                  </div>
                  <p className="text-xs opacity-90">
                    {passedNow
                      ? 'Théorie validée. Passez immédiatement en simulation de laboratoire pour débloquer le module suivant.'
                      : 'Insuffisant. Je ne vous laisse pas toucher le serveur en production avec ces lacunes. Relisez les corrections et recommencez.'}
                  </p>
                </div>
              </div>

              {passedNow ? (
                <button
                  type="button"
                  onClick={onGoToLab}
                  className="px-4 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  Démarrer le Labo {modNum}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRetryQuiz}
                  className="px-4 py-2.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-lg whitespace-nowrap shrink-0"
                >
                  Recommencer le contrôle
                </button>
              )}
            </div>
          )}

          {!submitted && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="text-xs text-slate-400 tabular-nums">
                {Object.keys(selectedAnswers).length} / {module.theoryQuiz.length} réponses sélectionnées
              </span>
              <button
                type="submit"
                disabled={!allAnswered}
                className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  allAnswered
                    ? 'bg-sky-600 hover:bg-sky-500 text-white'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                Soumettre le contrôle théorique
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
};

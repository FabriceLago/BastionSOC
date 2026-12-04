import React, { useState } from 'react';
import { Code2, Play, CheckCircle2, AlertTriangle, Eye, RotateCcw } from 'lucide-react';
import { DETECTION_CHALLENGES } from '../../data/socOpsData';

interface DetectionEngineeringViewProps {
  passedIds: string[];
  onPassChallenge: (challengeId: string) => void;
}

export const DetectionEngineeringView: React.FC<DetectionEngineeringViewProps> = ({
  passedIds,
  onPassChallenge
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const challenge = DETECTION_CHALLENGES[selectedIdx];

  const [codeByChallenge, setCodeByChallenge] = useState<Record<string, string>>(() =>
    Object.fromEntries(DETECTION_CHALLENGES.map((c) => [c.id, c.starterCode]))
  );
  const [showSolution, setShowSolution] = useState(false);
  const [testResult, setTestResult] = useState<{
    passed: boolean;
    missingTokens: string[];
    matchedLogs: Record<string, boolean>;
  } | null>(null);

  const currentCode = codeByChallenge[challenge.id] ?? challenge.starterCode;

  const selectChallenge = (idx: number) => {
    setSelectedIdx(idx);
    setShowSolution(false);
    setTestResult(null);
  };

  const MAX_RULE_LENGTH = 4000;

  const stripRuleComments = (source: string, language: string): string => {
    return source
      .split('\n')
      .map((line) => {
        if (language === 'Sigma') {
          return line.replace(/(^|\s)#.*$/, '');
        }
        return line.replace(/\/\/.*$/, '');
      })
      .join('\n');
  };

  const handleRunRule = () => {
    const activeCode = stripRuleComments(currentCode.slice(0, MAX_RULE_LENGTH), challenge.language);
    const lower = activeCode.toLowerCase();
    const missingTokens = challenge.requiredTokens.filter(
      (tok) => !lower.includes(tok.toLowerCase())
    );
    const passed = missingTokens.length === 0;

    const matchedLogs: Record<string, boolean> = {};
    challenge.sampleLogs.forEach((log) => {
      if (passed) {
        matchedLogs[log.id] = log.isAttack;
      } else {
        // Broad unrefined starter query matches benign logs too (False Positives)
        matchedLogs[log.id] = true;
      }
    });

    setTestResult({ passed, missingTokens, matchedLogs });
    if (passed) {
      onPassChallenge(challenge.id);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 4 columns: Challenge List */}
      <div className="lg:col-span-4 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 bg-[#0D131F] border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-200">Défis Detection Engineering</span>
          <span className="text-xs font-mono text-sky-400 tabular-nums">
            {passedIds.length}/{DETECTION_CHALLENGES.length}
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {DETECTION_CHALLENGES.map((c, idx) => {
            const active = idx === selectedIdx;
            const done = passedIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectChallenge(idx)}
                className={`w-full text-left p-4 transition-colors block ${
                  active ? 'bg-sky-950/35' : 'hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-sky-400 font-semibold">
                    {c.language} · {c.mitreId}
                  </span>
                  {done ? (
                    <span className="text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Validé
                    </span>
                  ) : (
                    <span className="text-slate-500">{c.difficulty}</span>
                  )}
                </div>
                <div className="text-sm font-medium text-slate-100 mt-1">{c.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 8 columns: Editor + Live Log Dataset Evaluator */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-slate-400">
                Langage : {challenge.language} · Technique MITRE {challenge.mitreId} · Niveau {challenge.difficulty}
              </div>
              <h2 className="text-xl font-bold text-slate-50 mt-1">{challenge.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setCodeByChallenge((prev) => ({ ...prev, [challenge.id]: challenge.starterCode }));
                setTestResult(null);
              }}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 bg-[#0B0F17] border border-slate-800 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{challenge.brief}</p>

          <div className="bg-[#080C12] border border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-2 bg-[#0D131F] border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-sky-400" />
                Éditeur {challenge.language}
              </span>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" />
                {showSolution ? 'Masquer la solution' : 'Voir un modèle'}
              </button>
            </div>
            <textarea
              rows={7}
              maxLength={MAX_RULE_LENGTH}
              value={currentCode}
              onChange={(e) =>
                setCodeByChallenge((prev) => ({
                  ...prev,
                  [challenge.id]: e.target.value.slice(0, MAX_RULE_LENGTH)
                }))
              }
              spellCheck={false}
              className="w-full p-4 bg-transparent text-xs sm:text-[13px] font-mono text-sky-100 leading-relaxed focus:outline-none resize-y"
            />
          </div>

          {showSolution && (
            <div className="p-4 bg-[#0B0F17] border border-slate-700/80 rounded-lg space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Modèle de référence du Maître de Stage ({challenge.language})</span>
                <button
                  type="button"
                  onClick={() =>
                    setCodeByChallenge((prev) => ({ ...prev, [challenge.id]: challenge.solutionExample }))
                  }
                  className="text-sky-400 hover:text-sky-300 font-medium"
                >
                  Copier dans l’éditeur
                </button>
              </div>
              <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap leading-relaxed">
                {challenge.solutionExample}
              </pre>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRunRule}
              className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Exécuter sur le jeu de logs test
            </button>
          </div>

          {testResult && (
            <div
              className={`p-4 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                testResult.passed
                  ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
              }`}
            >
              {testResult.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                {testResult.passed ? (
                  <span>{challenge.mentorFeedbackSuccess}</span>
                ) : (
                  <span>
                    Règle trop large (faux positifs générés) ou critère manquant. Éléments clés attendus
                    dans votre logique :{' '}
                    <strong className="font-mono">{testResult.missingTokens.join(', ')}</strong>.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Synthetic Test Dataset Preview */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3 bg-[#0D131F] border-b border-slate-800 text-xs font-semibold text-slate-300">
            Jeu de logs de validation (Vrais Positifs à capter vs Bruit légitime à ignorer)
          </div>
          <div className="divide-y divide-slate-800/80">
            {challenge.sampleLogs.map((log) => {
              const matched = testResult ? testResult.matchedLogs[log.id] : null;
              return (
                <div
                  key={log.id}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
                >
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="text-slate-200 break-words">{log.summary}</div>
                    <div className="text-slate-500">
                      Attendu : {log.isAttack ? 'ALERTE (Attaque)' : 'IGNORER (Légitime)'}
                    </div>
                  </div>
                  {matched !== null && (
                    <span
                      className={`shrink-0 font-semibold ${
                        matched && log.isAttack
                          ? 'text-emerald-400'
                          : !matched && !log.isAttack
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {matched && log.isAttack
                        ? 'TP Détecté'
                        : !matched && !log.isAttack
                        ? 'Bruit Filtré'
                        : matched && !log.isAttack
                        ? 'Faux Positif !'
                        : 'Attaque Manquée !'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

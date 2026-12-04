import React, { useState } from 'react';
import { Swords, Shield, CheckCircle2, ChevronRight, Terminal, FileCode2 } from 'lucide-react';
import { PURPLE_TEAM_SCENARIOS } from '../../data/advancedSocData';

interface PurpleTeamViewProps {
  completedIds: string[];
  onCompleteScenario: (scenarioId: string) => void;
}

export const PurpleTeamView: React.FC<PurpleTeamViewProps> = ({
  completedIds,
  onCompleteScenario
}) => {
  const scenario = PURPLE_TEAM_SCENARIOS[0];
  const [stepIdx, setStepIdx] = useState(0);
  const [answersByStep, setAnswersByStep] = useState<Record<number, number>>({});
  const [validatedSteps, setValidatedSteps] = useState<Record<number, boolean>>({});

  const step = scenario.steps[stepIdx];
  const selectedOption = answersByStep[step.stepNumber];
  const isStepCorrect = validatedSteps[step.stepNumber] === true;
  const completedCount = Object.values(validatedSteps).filter(Boolean).length;

  const handleSelectOption = (optIdx: number) => {
    setAnswersByStep((prev) => ({ ...prev, [step.stepNumber]: optIdx }));
    if (optIdx === step.defenseCheckCorrectIndex) {
      const nextValidated = { ...validatedSteps, [step.stepNumber]: true };
      setValidatedSteps(nextValidated);
      if (Object.values(nextValidated).filter(Boolean).length === scenario.steps.length) {
        onCompleteScenario(scenario.id);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header summary + Kill Chain Stepper */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-sky-400">
              Mode Purple Team · Passerelle {scenario.targetCerts.join(' / ')}
            </div>
            <h2 className="text-xl font-bold text-slate-50">{scenario.title}</h2>
            <p className="text-sm text-slate-400 max-w-3xl">{scenario.subtitle}</p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <div className="text-slate-400">Progression Kill Chain</div>
            <div className="text-lg font-bold text-emerald-400">
              {completedIds.includes(scenario.id)
                ? `${scenario.steps.length}/${scenario.steps.length} validées`
                : `${completedCount}/${scenario.steps.length} étapes`}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {scenario.steps.map((s, idx) => {
            const active = idx === stepIdx;
            const done = validatedSteps[s.stepNumber] || completedIds.includes(scenario.id);
            return (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`p-3.5 rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-sky-950/40 border-sky-500/70'
                    : 'bg-[#0B0F17] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Étape 0{s.stepNumber}</span>
                  {done ? (
                    <span className="text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      OK
                    </span>
                  ) : (
                    <span className="text-sky-400">{s.mitreId}</span>
                  )}
                </div>
                <div className="text-sm font-semibold text-slate-100 mt-1">{s.stage}</div>
                <div className="text-xs text-slate-400 truncate">{s.mitreName}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-side Red Team vs Blue Team */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* RED TEAM SIDE */}
        <div className="bg-[#111827] border border-rose-900/50 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="inline-flex items-center gap-2 text-rose-400 font-semibold text-sm">
                <Swords className="w-4 h-4" />
                Vue Attaquant (Red Team · {step.redTeamTool})
              </div>
              <span className="text-xs font-mono text-rose-300">{step.mitreId}</span>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-rose-400" />
                Commande exécutée par l’opérateur offensif
              </div>
              <pre className="p-4 bg-[#080C12] border border-slate-800 rounded-lg text-xs font-mono text-rose-200 whitespace-pre-wrap break-all leading-relaxed">
                {step.redTeamCommand}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-300">Objectif tactique de l’attaquant</div>
              <p className="text-sm text-slate-300 leading-relaxed">{step.redTeamIntent}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-500">
            Technique MITRE ATT&amp;CK : <span className="font-mono text-slate-300">{step.mitreId} — {step.mitreName}</span>
          </div>
        </div>

        {/* BLUE TEAM SIDE */}
        <div className="bg-[#111827] border border-sky-900/60 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="inline-flex items-center gap-2 text-sky-400 font-semibold text-sm">
                <Shield className="w-4 h-4" />
                Vue Défenseur (Blue Team · SOC)
              </div>
              <span className="text-xs font-mono text-slate-400 truncate max-w-[240px]">
                {step.blueTeamSource}
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium">Télémétrie générée en temps réel</div>
              <pre className="p-4 bg-[#080C12] border border-slate-800 rounded-lg text-xs font-mono text-sky-200 whitespace-pre-wrap break-words leading-relaxed">
                {step.blueTeamLog}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium inline-flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
                Règle de détection Sigma correspondante
              </div>
              <pre className="p-4 bg-[#080C12] border border-slate-800 rounded-lg text-xs font-mono text-emerald-300 whitespace-pre-wrap leading-relaxed">
                {step.sigmaRule}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Purple Team Validation Check */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="text-xs font-mono text-sky-400">
          Vérification Purple Team — Étape 0{step.stepNumber}
        </div>
        <h3 className="text-base font-semibold text-slate-100">{step.defenseCheckQuestion}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {step.defenseCheckOptions.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            const isCorrectOpt = idx === step.defenseCheckCorrectIndex;
            let style = 'bg-[#0B0F17] border-slate-800 text-slate-200 hover:border-slate-600';
            if (isChosen && isCorrectOpt) {
              style = 'bg-emerald-950/40 border-emerald-500 text-emerald-100';
            } else if (isChosen && !isCorrectOpt) {
              style = 'bg-rose-950/40 border-rose-500 text-rose-100';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`p-4 text-left text-xs sm:text-sm rounded-lg border transition-colors ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selectedOption !== undefined && (
          <div
            className={`p-4 rounded-lg border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3 ${
              selectedOption === step.defenseCheckCorrectIndex
                ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
            }`}
          >
            <span>
              {selectedOption === step.defenseCheckCorrectIndex
                ? step.defenseCheckExplanation
                : 'Réponse incorrecte. Relisez la télémétrie Blue Team et réessayez.'}
            </span>
            {isStepCorrect && stepIdx < scenario.steps.length - 1 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Étape suivante
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

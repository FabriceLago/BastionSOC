import React, { useEffect, useState } from 'react';
import { BookOpenCheck, ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

export interface LabSolutionStep {
  label: string;
  value: string;
  note?: string;
}

interface LabSolutionPanelProps {
  failedAttempts: number;
  threshold?: number;
  steps: LabSolutionStep[];
}

export const LabSolutionPanel: React.FC<LabSolutionPanelProps> = ({
  failedAttempts,
  threshold = 3,
  steps
}) => {
  const { t } = useI18n();
  const unlocked = failedAttempts >= threshold;
  const [expanded, setExpanded] = useState(false);

  // Automatically reveal the official walkthrough on the exact 3rd failed attempt
  useEffect(() => {
    if (failedAttempts === threshold) {
      setExpanded(true);
    } else if (failedAttempts === 0) {
      setExpanded(false);
    }
  }, [failedAttempts, threshold]);

  if (failedAttempts <= 0 || steps.length === 0) {
    return null;
  }

  if (!unlocked) {
    return (
      <div className="p-3 bg-[#0B0F17] border border-amber-900/50 rounded-lg flex items-center gap-2.5 text-xs text-amber-200/90">
        <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span className="tabular-nums">
          {t.lab.solutionAttemptCounter(failedAttempts, threshold)}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-[#0B0F17] border border-sky-700/70 rounded-xl overflow-hidden">
      <div className="px-4 py-3.5 bg-sky-950/35 border-b border-sky-800/50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <BookOpenCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-sky-100">
              {t.lab.solutionUnlockedTitle}
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {t.lab.solutionUnlockedSubtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="px-3 py-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              {t.lab.hideSolutionBtn}
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              {t.lab.showSolutionBtn}
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="p-4 space-y-2.5">
          {steps.map((step, idx) => (
            <div
              key={`${idx}-${step.label}`}
              className="p-3 bg-[#111827] border border-slate-800 rounded-lg space-y-1"
            >
              <div className="flex items-baseline gap-2 text-xs">
                <span className="font-mono text-sky-400 font-semibold tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="font-medium text-slate-200">{step.label}</span>
              </div>
              <div className="pl-6 font-mono text-xs text-emerald-300 break-all whitespace-pre-wrap">
                {step.value}
              </div>
              {step.note && (
                <p className="pl-6 text-[11px] text-slate-400 leading-relaxed">{step.note}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Moon, Code2, Briefcase, Layers } from 'lucide-react';
import { OpsProgress } from '../../types/soc';
import { NightShiftView } from './NightShiftView';
import { DetectionEngineeringView } from './DetectionEngineeringView';
import { InterviewSimulatorView } from './InterviewSimulatorView';
import { FlashcardsView } from './FlashcardsView';

interface TerrainSocViewProps {
  opsProgress: OpsProgress;
  onCompleteShift: (scorePercent: number) => void;
  onPassDetection: (challengeId: string) => void;
  onCompleteInterview: (scorePercent: number) => void;
  onToggleFlashcard: (cardId: string) => void;
}

type OpsSubTab = 'garde' | 'detection' | 'entretien' | 'flashcards';

export const TerrainSocView: React.FC<TerrainSocViewProps> = ({
  opsProgress,
  onCompleteShift,
  onPassDetection,
  onCompleteInterview,
  onToggleFlashcard
}) => {
  const [subTab, setSubTab] = useState<OpsSubTab>('garde');

  const tabs: Array<{ id: OpsSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'garde', label: 'Garde de Nuit (SLA)', icon: <Moon className="w-4 h-4" /> },
    { id: 'detection', label: 'Règles KQL / SPL / Sigma', icon: <Code2 className="w-4 h-4" /> },
    { id: 'entretien', label: 'Entretien SOC L1/L2', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'flashcards', label: 'Flashcards & Mémo', icon: <Layers className="w-4 h-4" /> }
  ];

  return (
    <div className="space-y-8">
      {/* Header + Workspace Sub-Navigation */}
      <div className="space-y-5 pb-5 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-medium text-sky-400">
            Entraînement opérationnel continu · Réflexes SOC L1 &amp; L2
          </div>
          <h1 className="text-3xl font-bold text-slate-50 mt-1">Terrain SOC</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Entraînez vos réflexes hors cours : permanence nocturne sous SLA, écriture de règles
            de détection SIEM/Sigma, entretien technique chronométré et révision espacée ciblée sur vos erreurs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#111827] border border-slate-800 rounded-lg w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'garde' && (
        <NightShiftView
          bestShiftScore={opsProgress.bestShiftScore}
          shiftsCompleted={opsProgress.shiftsCompleted}
          onCompleteShift={onCompleteShift}
        />
      )}

      {subTab === 'detection' && (
        <DetectionEngineeringView
          passedIds={opsProgress.passedDetectionIds}
          onPassChallenge={onPassDetection}
        />
      )}

      {subTab === 'entretien' && (
        <InterviewSimulatorView
          bestScore={opsProgress.bestInterviewScore}
          interviewsCompleted={opsProgress.interviewsCompleted}
          onCompleteInterview={onCompleteInterview}
        />
      )}

      {subTab === 'flashcards' && (
        <FlashcardsView
          masteredIds={opsProgress.masteredFlashcardIds}
          missedCertQuestionIds={opsProgress.missedCertQuestionIds}
          onToggleMastered={onToggleFlashcard}
        />
      )}
    </div>
  );
};

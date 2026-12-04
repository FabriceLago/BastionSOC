import React, { useState } from 'react';
import {
  Moon,
  Code2,
  Briefcase,
  Layers,
  FileText,
  Swords,
  Terminal,
  Crosshair
} from 'lucide-react';
import { OpsProgress } from '../../types/soc';
import { NightShiftView } from './NightShiftView';
import { DetectionEngineeringView } from './DetectionEngineeringView';
import { InterviewSimulatorView } from './InterviewSimulatorView';
import { FlashcardsView } from './FlashcardsView';
import { IncidentTicketWriterView } from './IncidentTicketWriterView';
import { PurpleTeamView } from './PurpleTeamView';
import { CertPracticalLabsView } from './CertPracticalLabsView';
import { ThreatHuntingView } from './ThreatHuntingView';

interface TerrainSocViewProps {
  opsProgress: OpsProgress;
  onCompleteShift: (scorePercent: number) => void;
  onPassDetection: (challengeId: string) => void;
  onCompleteInterview: (scorePercent: number) => void;
  onToggleFlashcard: (cardId: string) => void;
  onPassTicket: (ticketId: string) => void;
  onCompletePurple: (scenarioId: string) => void;
  onPassCertLab: (labId: string) => void;
  onPassHunt: (huntId: string) => void;
}

type OpsSubTab =
  | 'garde'
  | 'detection'
  | 'tickets'
  | 'purple'
  | 'chasse'
  | 'certlabs'
  | 'entretien'
  | 'flashcards';

export const TerrainSocView: React.FC<TerrainSocViewProps> = ({
  opsProgress,
  onCompleteShift,
  onPassDetection,
  onCompleteInterview,
  onToggleFlashcard,
  onPassTicket,
  onCompletePurple,
  onPassCertLab,
  onPassHunt
}) => {
  const [subTab, setSubTab] = useState<OpsSubTab>('garde');

  const tabs: Array<{ id: OpsSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'garde', label: 'Garde de Nuit', icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'detection', label: 'KQL / SPL / Sigma', icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: 'tickets', label: 'Rapports & Escalade', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'purple', label: 'Mode Purple Team', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'chasse', label: 'Threat Hunting', icon: <Crosshair className="w-3.5 h-3.5" /> },
    { id: 'certlabs', label: 'Labos OSCP / CEH / ISO', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'entretien', label: 'Entretien SOC', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'flashcards', label: 'Flashcards', icon: <Layers className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="space-y-8">
      {/* Header + Workspace Sub-Navigation */}
      <div className="space-y-5 pb-5 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-medium text-sky-400">
            Entraînement opérationnel continu · Réflexes SOC L1, L2, Red/Blue &amp; Audit
          </div>
          <h1 className="text-3xl font-bold text-slate-50 mt-1">Terrain SOC</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Entraînez vos réflexes sur 8 ateliers terrain : permanence SLA, détection KQL/SPL/Sigma,
            rédaction de rapports d’incident, mode Purple Team, Threat Hunting libre, mini-labos
            OSCP/CEH/ISO 27001, entretien technique et flashcards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#111827] border border-slate-800 rounded-xl">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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

      {subTab === 'tickets' && (
        <IncidentTicketWriterView
          passedIds={opsProgress.passedTicketIds || []}
          onPassTicket={onPassTicket}
        />
      )}

      {subTab === 'purple' && (
        <PurpleTeamView
          completedIds={opsProgress.completedPurpleIds || []}
          onCompleteScenario={onCompletePurple}
        />
      )}

      {subTab === 'chasse' && (
        <ThreatHuntingView
          passedIds={opsProgress.passedHuntIds || []}
          onPassHunt={onPassHunt}
        />
      )}

      {subTab === 'certlabs' && (
        <CertPracticalLabsView
          passedIds={opsProgress.passedCertLabIds || []}
          onPassCertLab={onPassCertLab}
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

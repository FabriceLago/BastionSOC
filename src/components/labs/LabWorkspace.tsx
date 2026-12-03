import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SocModule } from '../../types/soc';
import { TerminalLab } from './TerminalLab';
import { PhishingLab } from './PhishingLab';
import { SiemLab } from './SiemLab';
import { EdrLab } from './EdrLab';
import { IncidentResponseLab } from './IncidentResponseLab';
import { CloudAuditLab } from './CloudAuditLab';
import { PcapLab } from './PcapLab';
import { ThreatIntelLab } from './ThreatIntelLab';
import { MentorBriefing } from '../MentorBriefing';

interface LabWorkspaceProps {
  module: SocModule;
  alreadyPassed: boolean;
  hasNextModule: boolean;
  onPassLab: () => void;
  onBackToCourse: () => void;
  onGoNextModule: () => void;
}

export const LabWorkspace: React.FC<LabWorkspaceProps> = ({
  module,
  alreadyPassed,
  hasNextModule,
  onPassLab,
  onBackToCourse,
  onGoNextModule
}) => {
  const renderSimulator = () => {
    switch (module.lab.type) {
      case 'terminal':
        return <TerminalLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'phishing':
        return <PhishingLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'siem':
        return <SiemLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'edr':
        return <EdrLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'incident_response':
        return (
          <IncidentResponseLab
            config={module.lab}
            alreadyPassed={alreadyPassed}
            onPass={onPassLab}
          />
        );
      case 'cloud_audit':
        return <CloudAuditLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'pcap':
        return <PcapLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'threat_intel':
        return <ThreatIntelLab config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs text-slate-400">
            Module {module.number} · {module.phase} · Simulation pratique obligatoire
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
            Labo {module.number} : {module.title}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCourse}
            className="px-4 py-2 text-xs font-medium text-slate-300 bg-[#111827] hover:bg-slate-800 border border-slate-800 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Revoir le cours
          </button>
          {alreadyPassed && hasNextModule && (
            <button
              type="button"
              onClick={onGoNextModule}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              Module suivant débloqué
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {alreadyPassed && (
        <MentorBriefing
          tone="success"
          title="Validation du Maître de Stage — Labo réussi"
          message={module.mentorPassDebrief}
          action={
            hasNextModule ? (
              <button
                type="button"
                onClick={onGoNextModule}
                className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                Accéder au module {module.number + 1}
              </button>
            ) : undefined
          }
        />
      )}

      {renderSimulator()}
    </div>
  );
};

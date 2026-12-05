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
import { useI18n } from '../../i18n/I18nContext';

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
  const { t, localizeModule } = useI18n();
  const modMeta = localizeModule(module);
  const renderSimulator = () => {
    switch (module.lab.type) {
      case 'terminal':
        return <TerminalLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'phishing':
        return <PhishingLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'siem':
        return <SiemLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'edr':
        return <EdrLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'incident_response':
        return (
          <IncidentResponseLab
            key={module.id}
            config={module.lab}
            alreadyPassed={alreadyPassed}
            onPass={onPassLab}
          />
        );
      case 'cloud_audit':
        return <CloudAuditLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'pcap':
        return <PcapLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
      case 'threat_intel':
        return <ThreatIntelLab key={module.id} config={module.lab} alreadyPassed={alreadyPassed} onPass={onPassLab} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs text-slate-400">
            {t.nav.moduleWord} {module.number} · {modMeta.phase} · {t.lab.mandatorySim}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
            {t.nav.labWord} {module.number} : {modMeta.title}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCourse}
            className="px-4 py-2 text-xs font-medium text-slate-300 bg-[#111827] hover:bg-slate-800 border border-slate-800 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.lab.reviewCourse}
          </button>
          {alreadyPassed && hasNextModule && (
            <button
              type="button"
              onClick={onGoNextModule}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {t.lab.nextModuleUnlocked}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {alreadyPassed && (
        <MentorBriefing
          tone="success"
          title={t.lab.validationTitle}
          message={module.mentorPassDebrief}
          action={
            hasNextModule ? (
              <button
                type="button"
                onClick={onGoNextModule}
                className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.lab.accessModule(module.number + 1)}
              </button>
            ) : undefined
          }
        />
      )}

      {renderSimulator()}
    </div>
  );
};

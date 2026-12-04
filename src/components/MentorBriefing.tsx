import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface MentorBriefingProps {
  title: string;
  message: string;
  tone?: 'default' | 'warning' | 'success';
  action?: React.ReactNode;
}

const MENTOR_IMG = '/src/assets/images/mentor_marc_portrait_1796333832320.jpg';

export const MentorBriefing: React.FC<MentorBriefingProps> = ({
  title,
  message,
  tone = 'default',
  action
}) => {
  const { t } = useI18n();
  const [imgError, setImgError] = useState(false);

  const surfaceStyles =
    tone === 'success'
      ? 'bg-emerald-950/20 border-emerald-800/60'
      : tone === 'warning'
      ? 'bg-amber-950/20 border-amber-800/60'
      : 'bg-[#111827] border-slate-800';

  return (
    <section className={`rounded-xl border p-5 sm:p-6 ${surfaceStyles}`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-700/80 bg-[#0B0F17] shrink-0 flex items-center justify-center">
          {!imgError ? (
            <img
              src={MENTOR_IMG}
              alt={`Marc Delacroix, ${t.mentor.role}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Shield className="w-6 h-6 text-sky-400" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="text-xs text-slate-400">
            Marc Delacroix · {t.mentor.role} · {title}
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{message}</p>
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
};

import React, { useMemo } from 'react';
import { SocModule, TraineeProgress, OpsProgress } from '../types/soc';
import { Calendar, Target } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface CompetencyRadarSectionProps {
  modules: SocModule[];
  progress: TraineeProgress;
  opsProgress: OpsProgress;
}

interface DomainScore {
  key: string;
  label: string;
  score: number;
  recommendation: string;
}

export const CompetencyRadarSection: React.FC<CompetencyRadarSectionProps> = ({
  modules,
  progress,
  opsProgress
}) => {
  const { t } = useI18n();
  const domainScores = useMemo<DomainScore[]>(() => {
    const isModDone = (id: string) =>
      Boolean(progress.modules[id]?.coursePassed && progress.modules[id]?.labPassed);

    const bestCertFor = (ids: string[]) => {
      const relevant = progress.certAttempts.filter((a) => ids.includes(a.certId));
      if (relevant.length === 0) return 0;
      return Math.max(...relevant.map((a) => a.scorePercent));
    };

    const pct = (achieved: number, max: number) =>
      Math.min(100, Math.round((achieved / Math.max(1, max)) * 100));

    // 1. Réseau & PCAP
    const netPts =
      (isModDone('mod-01-reseau') ? 35 : 0) +
      (isModDone('mod-02-linux-logs') ? 25 : 0) +
      (isModDone('mod-09-pcap') ? 30 : 0) +
      (opsProgress.passedCertLabIds?.includes('certlab-ceh-nmap') ? 10 : 0);

    // 2. Windows / AD / SIEM
    const winPts =
      (isModDone('mod-04-siem') ? 25 : 0) +
      (isModDone('mod-05-edr') ? 25 : 0) +
      (isModDone('mod-06-mitre-ad') ? 25 : 0) +
      Math.min(25, (opsProgress.passedDetectionIds?.length || 0) * 7);

    // 3. Cloud & Identité
    const cloudCert = bestCertFor(['aws-sa', 'aws-clf', 'az-900', 'az-305', 'gcp-cdl', 'sc-900']);
    const cloudPts =
      (isModDone('mod-08-cloud-aws') ? 35 : 0) +
      (isModDone('mod-10-sentinel-entra') ? 35 : 0) +
      Math.round(cloudCert * 0.3);

    // 4. Threat Intel, Chasse & IR
    const ctiPts =
      (isModDone('mod-03-phishing') ? 20 : 0) +
      (isModDone('mod-07-ir-ransomware') ? 25 : 0) +
      (isModDone('mod-11-threat-intel') ? 25 : 0) +
      Math.min(15, (opsProgress.passedHuntIds?.length || 0) * 8) +
      Math.min(15, (opsProgress.passedTicketIds?.length || 0) * 8);

    // 5. GRC, Audit & Gouvernance
    const grcCert = bestCertFor(['iso-27001', 'cissp', 'security-plus']);
    const grcPts =
      Math.round(grcCert * 0.6) +
      (opsProgress.passedCertLabIds?.includes('certlab-iso27001-soa') ? 25 : 0) +
      (opsProgress.passedTicketIds?.includes('tkt-rssi-m365-aitm') ? 15 : 0);

    // 6. Offensif & Purple Team
    const offCert = bestCertFor(['oscp', 'ceh']);
    const offPts =
      Math.round(offCert * 0.45) +
      (opsProgress.passedCertLabIds?.includes('certlab-oscp-privesc') ? 20 : 0) +
      (opsProgress.passedCertLabIds?.includes('certlab-ceh-nmap') ? 15 : 0) +
      ((opsProgress.completedPurpleIds?.length || 0) > 0 ? 20 : 0);

    return [
      {
        key: 'reseau',
        label: t.radar.domains.reseau.label,
        score: pct(netPts, 100),
        recommendation: t.radar.domains.reseau.rec
      },
      {
        key: 'winad',
        label: t.radar.domains.winad.label,
        score: pct(winPts, 100),
        recommendation: t.radar.domains.winad.rec
      },
      {
        key: 'cloud',
        label: t.radar.domains.cloud.label,
        score: pct(cloudPts, 100),
        recommendation: t.radar.domains.cloud.rec
      },
      {
        key: 'cti',
        label: t.radar.domains.cti.label,
        score: pct(ctiPts, 100),
        recommendation: t.radar.domains.cti.rec
      },
      {
        key: 'grc',
        label: t.radar.domains.grc.label,
        score: pct(grcPts, 100),
        recommendation: t.radar.domains.grc.rec
      },
      {
        key: 'offensif',
        label: t.radar.domains.offensif.label,
        score: pct(offPts, 100),
        recommendation: t.radar.domains.offensif.rec
      }
    ];
  }, [modules, progress, opsProgress, t]);

  const l1Readiness = useMemo(() => {
    const coreL1Mods = ['mod-01-reseau', 'mod-02-linux-logs', 'mod-03-phishing', 'mod-04-siem', 'mod-05-edr'];
    const doneL1 = coreL1Mods.filter(
      (id) => progress.modules[id]?.coursePassed && progress.modules[id]?.labPassed
    ).length;
    const shiftBonus = (opsProgress.bestShiftScore || 0) >= 70 ? 15 : Math.round((opsProgress.bestShiftScore || 0) * 0.15);
    const ticketBonus = (opsProgress.passedTicketIds?.length || 0) > 0 ? 15 : 0;
    const interviewBonus = (opsProgress.bestInterviewScore || 0) >= 70 ? 10 : 0;
    return Math.min(100, Math.round((doneL1 / coreL1Mods.length) * 60 + shiftBonus + ticketBonus + interviewBonus));
  }, [progress, opsProgress]);

  const l2Readiness = useMemo(() => {
    const avgDomains =
      domainScores.reduce((acc, d) => acc + d.score, 0) / Math.max(1, domainScores.length);
    const huntBonus = Math.min(15, (opsProgress.passedHuntIds?.length || 0) * 8);
    const purpleBonus = (opsProgress.completedPurpleIds?.length || 0) > 0 ? 10 : 0;
    return Math.min(100, Math.round(avgDomains * 0.75 + huntBonus + purpleBonus));
  }, [domainScores, opsProgress]);

  // Identify 3 weakest domains for personalized 30/60/90 day roadmap
  const sortedWeakest = useMemo(
    () => [...domainScores].sort((a, b) => a.score - b.score),
    [domainScores]
  );

  // SVG Hexagonal Radar Geometry
  const cx = 160;
  const cy = 150;
  const maxR = 104;
  const angles = domainScores.map((_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / domainScores.length);

  const polygonPoints = (ratio: number) =>
    angles
      .map((a) => `${(cx + Math.cos(a) * maxR * ratio).toFixed(1)},${(cy + Math.sin(a) * maxR * ratio).toFixed(1)}`)
      .join(' ');

  const dataPoints = domainScores
    .map((d, i) => {
      const r = Math.max(0.08, d.score / 100) * maxR;
      return `${(cx + Math.cos(angles[i]) * r).toFixed(1)},${(cy + Math.sin(angles[i]) * r).toFixed(1)}`;
    })
    .join(' ');

  const roadmapPhases = [
    {
      horizon: t.radar.day1,
      focus: sortedWeakest[0]?.label || t.radar.domains.reseau.label,
      target: sortedWeakest[0]?.recommendation || '',
      metric: t.radar.currentToGoal(sortedWeakest[0]?.score ?? 0, 65)
    },
    {
      horizon: t.radar.day31,
      focus: sortedWeakest[1]?.label || t.radar.domains.cloud.label,
      target: sortedWeakest[1]?.recommendation || '',
      metric: t.radar.currentToGoal(sortedWeakest[1]?.score ?? 0, 75)
    },
    {
      horizon: t.radar.day61,
      focus: sortedWeakest[2]?.label || t.radar.domains.grc.label,
      target: t.radar.day61Target,
      metric: t.radar.roleTarget(l1Readiness, l2Readiness)
    }
  ];

  return (
    <section className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-mono text-sky-400">
            {t.radar.eyebrow}
          </div>
          <h2 className="text-lg font-bold text-slate-50 mt-1">
            {t.radar.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-400">{t.radar.l1Index} </span>
            <strong className={l1Readiness >= 75 ? 'text-emerald-400' : 'text-sky-400'}>
              {l1Readiness}%
            </strong>
          </div>
          <div>
            <span className="text-slate-400">{t.radar.l2Index} </span>
            <strong className={l2Readiness >= 75 ? 'text-emerald-400' : 'text-amber-300'}>
              {l2Readiness}%
            </strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left 5 cols: SVG Radar Chart */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#0B0F17] border border-slate-800/80 rounded-xl p-4">
          <svg
            viewBox="0 0 320 300"
            className="w-full max-w-[320px] h-auto"
            role="img"
            aria-label={t.radar.ariaLabel}
          >
            {/* Concentric Grid */}
            {[0.25, 0.5, 0.75, 1].map((ratio) => (
              <polygon
                key={ratio}
                points={polygonPoints(ratio)}
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}

            {/* Axes */}
            {angles.map((a, i) => (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={(cx + Math.cos(a) * maxR).toFixed(1)}
                y2={(cy + Math.sin(a) * maxR).toFixed(1)}
                stroke="#1E293B"
                strokeWidth="1"
              />
            ))}

            {/* Trainee Data Polygon */}
            <polygon
              points={dataPoints}
              fill="rgba(14, 165, 233, 0.22)"
              stroke="#38BDF8"
              strokeWidth="2"
            />

            {/* Data Vertices */}
            {domainScores.map((d, i) => {
              const r = Math.max(0.08, d.score / 100) * maxR;
              const x = cx + Math.cos(angles[i]) * r;
              const y = cy + Math.sin(angles[i]) * r;
              return <circle key={d.key} cx={x} cy={y} r="3.5" fill="#38BDF8" />;
            })}

            {/* Axis Labels */}
            {domainScores.map((d, i) => {
              const lx = cx + Math.cos(angles[i]) * (maxR + 24);
              const ly = cy + Math.sin(angles[i]) * (maxR + 20);
              const anchor =
                Math.abs(Math.cos(angles[i])) < 0.2
                  ? 'middle'
                  : Math.cos(angles[i]) > 0
                  ? 'start'
                  : 'end';
              return (
                <text
                  key={d.key}
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  className="fill-slate-300 text-[10px] font-medium"
                >
                  {d.label}
                </text>
              );
            })}
          </svg>
        </div>

        {/* Right 7 cols: Domain Bars + Readiness Verdicts */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {domainScores.map((d) => (
              <div key={d.key} className="p-3.5 bg-[#0B0F17] border border-slate-800/80 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{d.label}</span>
                  <span className="font-mono font-semibold text-sky-400 tabular-nums">{d.score}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      d.score >= 70 ? 'bg-emerald-500' : d.score >= 40 ? 'bg-sky-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.max(4, d.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 bg-[#0D131F] border border-slate-800 rounded-lg space-y-1">
              <div className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-sky-400" />
                {t.radar.verdictL1}
              </div>
              <div className="text-base font-bold text-slate-50 font-mono tabular-nums">
                {l1Readiness}% —{' '}
                {l1Readiness >= 75
                  ? t.radar.l1High
                  : l1Readiness >= 45
                  ? t.radar.l1Mid
                  : t.radar.l1Low}
              </div>
            </div>

            <div className="p-4 bg-[#0D131F] border border-slate-800 rounded-lg space-y-1">
              <div className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                {t.radar.verdictL2}
              </div>
              <div className="text-base font-bold text-slate-50 font-mono tabular-nums">
                {l2Readiness}% —{' '}
                {l2Readiness >= 75
                  ? t.radar.l2High
                  : l2Readiness >= 45
                  ? t.radar.l2Mid
                  : t.radar.l2Low}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Personalized 30 / 60 / 90 Day Revision Plan */}
      <div className="pt-4 border-t border-slate-800 space-y-3">
        <div className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-sky-400" />
          {t.radar.planHeading}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roadmapPhases.map((phase) => (
            <div
              key={phase.horizon}
              className="p-4 bg-[#0D131F] border border-slate-800 rounded-lg space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-sky-400">{phase.horizon}</div>
                <div className="text-sm font-semibold text-slate-100">{phase.focus}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{phase.target}</p>
              </div>
              <div className="text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-800/80 tabular-nums">
                {phase.metric}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

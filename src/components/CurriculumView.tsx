import React, { useState } from 'react';
import { Lock, CheckCircle2, ArrowRight, Terminal, BookOpen, Shield } from 'lucide-react';
import { SocModule, TraineeProgress } from '../types/soc';
import { MentorBriefing } from './MentorBriefing';
import { useI18n } from '../i18n/I18nContext';

interface CurriculumViewProps {
  modules: SocModule[];
  progress: TraineeProgress;
  unlockedCount: number;
  onOpenCourse: (moduleId: string) => void;
  onOpenLab: (moduleId: string) => void;
  onOpenCertifications: () => void;
}

const HERO_IMG = '/src/assets/images/hero_soc_command_1796333833197.jpg';

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  modules,
  progress,
  unlockedCount,
  onOpenCourse,
  onOpenLab,
  onOpenCertifications
}) => {
  const { t, localizeModule } = useI18n();
  const [heroImgError, setHeroImgError] = useState(false);

  const visibleModules = modules.slice(0, unlockedCount);
  const hiddenRemainingCount = Math.max(0, modules.length - unlockedCount);

  const completedModulesCount = modules.filter(
    (m) => progress.modules[m.id]?.coursePassed && progress.modules[m.id]?.labPassed
  ).length;

  const currentActiveModule = modules[Math.min(unlockedCount - 1, modules.length - 1)];
  const currentActiveState = progress.modules[currentActiveModule.id];
  const progressPct = Math.round((completedModulesCount / modules.length) * 100);

  const rankLabel =
    completedModulesCount >= 11
      ? t.ranks.l2Expert
      : completedModulesCount >= 8
      ? t.ranks.l2Confirmed
      : completedModulesCount >= 5
      ? t.ranks.l1Ops
      : completedModulesCount >= 2
      ? t.ranks.preSoc
      : t.ranks.level0;

  return (
    <div className="space-y-10">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs font-medium text-sky-400">
              {t.curriculum.eyebrow}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-50 leading-tight tracking-tight">
              {t.curriculum.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {t.curriculum.heroDesc}
            </p>
          </div>

          <div className="space-y-5 pt-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t.curriculum.currentRank} <strong className="text-slate-100">{rankLabel}</strong></span>
                <span className="font-mono tabular-nums text-slate-200">
                  {t.curriculum.modulesCount(completedModulesCount, modules.length, progressPct)}
                </span>
              </div>
              <div className="h-2 bg-[#0B0F17] rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-sky-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  currentActiveState?.coursePassed && !currentActiveState?.labPassed
                    ? onOpenLab(currentActiveModule.id)
                    : onOpenCourse(currentActiveModule.id)
                }
                className="px-5 py-2.5 text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                {currentActiveState?.coursePassed && !currentActiveState?.labPassed
                  ? t.curriculum.launchLabBtn(currentActiveModule.number)
                  : t.curriculum.openModuleBtn(currentActiveModule.number)}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenCertifications}
                className="px-5 py-2.5 text-sm font-medium text-slate-200 bg-[#0B0F17] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {t.curriculum.prepCertsBtn}
              </button>
            </div>
          </div>
        </div>

        {/* Hero Visual Anchor */}
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-800 min-h-[260px] bg-[#0F172A]">
          {!heroImgError ? (
            <img
              src={HERO_IMG}
              alt="Bastion SOC Command Center"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 to-[#0B0F17]">
              <Shield className="w-12 h-12 text-sky-400 mb-3" />
              <span className="text-sm font-semibold text-slate-200">Bastion SOC Operations Center</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/40 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-5 space-y-1">
            <div className="text-xs font-mono text-sky-300">{t.curriculum.heroRuleEyebrow}</div>
            <p className="text-sm font-medium text-slate-100">
              {t.curriculum.heroRuleText}
            </p>
          </div>
        </div>
      </section>

      {/* Strict Mentor Directive */}
      <MentorBriefing
        title={t.curriculum.openingDirective}
        message={
          completedModulesCount === modules.length
            ? t.curriculum.allDoneDirective
            : t.curriculum.assignedDirective(currentActiveModule.number, localizeModule(currentActiveModule).title)
        }
      />

      {/* Gated Visible Modules List */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800/80">
          <div>
            <h2 className="text-2xl font-bold text-slate-50">{t.curriculum.unlockedHeading}</h2>
            <p className="text-sm text-slate-400 mt-1">
              {t.curriculum.unlockedSub}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400 tabular-nums">
            {t.curriculum.accessibleCount(visibleModules.length, modules.length)}
          </div>
        </div>

        <div className="space-y-4">
          {visibleModules.map((mod) => {
            const state = progress.modules[mod.id];
            const courseDone = Boolean(state?.coursePassed);
            const labDone = Boolean(state?.labPassed);
            const fullyDone = courseDone && labDone;
            const modMeta = localizeModule(mod);

            return (
              <article
                key={mod.id}
                className={`rounded-xl border p-6 transition-colors ${
                  fullyDone
                    ? 'bg-[#111827] border-slate-800'
                    : 'bg-[#131C2E] border-sky-700/60'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                      <span className="font-mono text-slate-300">
                        {t.nav.moduleWord} {String(mod.number).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{modMeta.phase}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{mod.durationMinutes} min</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          fullyDone
                            ? 'text-emerald-400 font-medium'
                            : courseDone
                            ? 'text-amber-300 font-medium'
                            : 'text-sky-400 font-medium'
                        }
                      >
                        {fullyDone
                          ? t.curriculum.statusValidated
                          : courseDone
                          ? t.curriculum.statusLabNeeded
                          : t.curriculum.statusCourseNeeded}
                      </span>
                    </div>

                    <h3 className="text-xl font-semibold text-slate-50">
                      {String(mod.number).padStart(2, '0')}. {modMeta.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{modMeta.subtitle}</p>

                    <div className="text-xs text-slate-400 pt-1">
                      {t.curriculum.skillsLabel} {mod.skills.join(' · ')}
                    </div>
                  </div>

                  {/* Two-Step Action Buttons */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenCourse(mod.id)}
                      className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                        courseDone
                          ? 'bg-[#0B0F17] text-emerald-300 border border-emerald-800/60 hover:bg-slate-800'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {courseDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <BookOpen className="w-4 h-4" />
                      )}
                      {courseDone ? t.curriculum.reviewCourse : t.curriculum.takeCourse}
                    </button>

                    <button
                      type="button"
                      disabled={!courseDone}
                      onClick={() => onOpenLab(mod.id)}
                      className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                        !courseDone
                          ? 'bg-[#0B0F17] text-slate-500 border border-slate-800 cursor-not-allowed'
                          : labDone
                          ? 'bg-[#0B0F17] text-emerald-300 border border-emerald-800/60 hover:bg-slate-800'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {!courseDone ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : labDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Terminal className="w-4 h-4" />
                      )}
                      {!courseDone
                        ? t.curriculum.labLocked
                        : labDone
                        ? t.curriculum.redoLab
                        : t.curriculum.launchRealLab}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Strict Hidden Gate Notice — Next courses are NOT displayed until unlocked */}
        {hiddenRemainingCount > 0 && (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#0D131F] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-lg bg-[#111827] border border-slate-800 text-slate-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-200">
                  {t.curriculum.hiddenModulesTitle(hiddenRemainingCount)}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                  {t.curriculum.hiddenModulesDesc(unlockedCount + 1, unlockedCount)}
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
              {t.curriculum.prereqLabel(String(unlockedCount).padStart(2, '0'))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

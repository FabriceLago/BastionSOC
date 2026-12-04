import React, { useState } from 'react';
import { CheckCircle2, Lock, RotateCcw, Award } from 'lucide-react';
import { SocModule, CertificationTrack, TraineeProgress, OpsProgress } from '../types/soc';
import { DETECTION_CHALLENGES, FLASHCARD_DECK } from '../data/socOpsData';
import { MentorBriefing } from './MentorBriefing';
import { CompetencyRadarSection } from './CompetencyRadarSection';
import {
  INCIDENT_TICKET_SCENARIOS,
  PURPLE_TEAM_SCENARIOS,
  THREAT_HUNT_SCENARIOS
} from '../data/advancedSocData';
import { useI18n } from '../i18n/I18nContext';

interface LogbookViewProps {
  modules: SocModule[];
  certifications: CertificationTrack[];
  progress: TraineeProgress;
  opsProgress: OpsProgress;
  unlockedCount: number;
  onResetProgress: () => void;
  onOpenCertifications: () => void;
  onOpenTerrain: () => void;
}

export const LogbookView: React.FC<LogbookViewProps> = ({
  modules,
  certifications,
  progress,
  opsProgress,
  unlockedCount,
  onResetProgress,
  onOpenCertifications,
  onOpenTerrain
}) => {
  const { t, localizeModule } = useI18n();
  const [confirmReset, setConfirmReset] = useState(false);

  const completedModules = modules.filter(
    (m) => progress.modules[m.id]?.coursePassed && progress.modules[m.id]?.labPassed
  );
  const passedCertIds = new Set(
    progress.certAttempts.filter((a) => a.passed).map((a) => a.certId)
  );

  const currentRank =
    completedModules.length >= 11
      ? t.ranks.l2Expert
      : completedModules.length >= 8
      ? t.ranks.l2Confirmed
      : completedModules.length >= 5
      ? t.ranks.l1Ops
      : completedModules.length >= 2
      ? t.ranks.preSocFull
      : t.ranks.level0;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs text-sky-400">{t.logbook.eyebrow}</div>
          <h1 className="text-3xl font-bold text-slate-50 mt-1">{t.logbook.title}</h1>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-rose-300 bg-[#111827] border border-slate-800 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.logbook.resetBtn}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-300">{t.logbook.resetConfirmPrompt}</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-md whitespace-nowrap"
              >
                {t.logbook.confirm}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 text-slate-200 rounded-md whitespace-nowrap"
              >
                {t.logbook.cancel}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">{t.logbook.kpiRank}</div>
          <div className="text-lg font-bold text-slate-50 mt-1.5">{currentRank}</div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">{t.logbook.kpiModules}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-400 mt-1">
            {completedModules.length} / {modules.length}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">{t.logbook.kpiCerts}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {passedCertIds.size} / {certifications.length}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">{t.logbook.kpiRules}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-100 mt-1">
            {opsProgress.passedDetectionIds.length} / {DETECTION_CHALLENGES.length}
          </div>
        </div>
      </div>

      {/* Terrain SOC Operational Readiness Strip */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div>
            <span className="text-slate-400">{t.logbook.nightShift} </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {opsProgress.bestShiftScore !== null ? `${opsProgress.bestShiftScore}%` : t.logbook.notEvaluated}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">{t.logbook.incidentReports} </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.passedTicketIds || []).length}/{INCIDENT_TICKET_SCENARIOS.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">{t.logbook.purpleTeam} </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.completedPurpleIds || []).length}/{PURPLE_TEAM_SCENARIOS.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">{t.logbook.threatHunting} </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.passedHuntIds || []).length}/{THREAT_HUNT_SCENARIOS.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">{t.logbook.certLabs} </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.passedCertLabIds || []).length}/3
            </strong>
          </div>
          <div>
            <span className="text-slate-400">{t.logbook.flashcards} </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {opsProgress.masteredFlashcardIds.length} / {FLASHCARD_DECK.length + opsProgress.missedCertQuestionIds.length}
            </strong>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenTerrain}
          className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
        >
          {t.logbook.openTerrain}
        </button>
      </div>

      {/* Idea 4: 6-Axis Competency Radar, Readiness Index & 30/60/90 Roadmap */}
      <CompetencyRadarSection
        modules={modules}
        progress={progress}
        opsProgress={opsProgress}
      />

      <MentorBriefing
        title={t.logbook.tutorEvalTitle}
        message={
          completedModules.length === 0
            ? t.logbook.tutorEval0
            : completedModules.length < 5
            ? t.logbook.tutorEvalL1(completedModules.length)
            : completedModules.length < 11
            ? t.logbook.tutorEvalL2
            : t.logbook.tutorEvalDone
        }
      />

      {/* Competency Matrix */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">{t.logbook.unlockedModulesJournal}</h2>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {t.logbook.accessibleShort(unlockedCount, modules.length)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3 font-medium">{t.logbook.colModule}</th>
                <th className="px-6 py-3 font-medium">{t.logbook.colPhase}</th>
                <th className="px-6 py-3 font-medium">{t.logbook.colTheory}</th>
                <th className="px-6 py-3 font-medium">{t.logbook.colLab}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {modules.slice(0, unlockedCount).map((m) => {
                const st = progress.modules[m.id];
                const meta = localizeModule(m);
                return (
                  <tr key={m.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-3.5 font-medium text-slate-100">
                      {String(m.number).padStart(2, '0')}. {meta.title}
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 whitespace-nowrap">{meta.phase}</td>
                    <td className="px-6 py-3.5 whitespace-nowrap font-mono">
                      {st?.coursePassed ? (
                        <span className="text-emerald-400 inline-flex items-center gap-1.5 tabular-nums">
                          <CheckCircle2 className="w-4 h-4" />
                          {t.logbook.validatedScore(st.bestQuizScore)}
                        </span>
                      ) : (
                        <span className="text-amber-300">{t.logbook.toValidate}</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap font-mono">
                      {st?.labPassed ? (
                        <span className="text-emerald-400 inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          {t.logbook.validated}
                        </span>
                      ) : st?.coursePassed ? (
                        <span className="text-sky-400">{t.logbook.readyToLaunch}</span>
                      ) : (
                        <span className="text-slate-500 inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          {t.logbook.locked}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {unlockedCount < modules.length && (
          <div className="px-6 py-3.5 bg-[#0D131F] border-t border-slate-800 text-xs text-slate-400">
            {t.logbook.moreHidden(modules.length - unlockedCount, String(unlockedCount).padStart(2, '0'))}
          </div>
        )}
      </section>

      {/* Certification Exam History */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">
            {t.logbook.examHistoryTitle}
          </h2>
          <button
            type="button"
            onClick={onOpenCertifications}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
          >
            {t.logbook.openExamCenter}
          </button>
        </div>

        {progress.certAttempts.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <Award className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-400">
              {t.logbook.noExamsYet}
            </p>
            <button
              type="button"
              onClick={onOpenCertifications}
              className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors"
            >
              {t.logbook.launchFirstExam}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3 font-medium">{t.logbook.colCert}</th>
                  <th className="px-6 py-3 font-medium">{t.logbook.colMode}</th>
                  <th className="px-6 py-3 font-medium">{t.logbook.colDate}</th>
                  <th className="px-6 py-3 font-medium text-right">{t.logbook.colScore}</th>
                  <th className="px-6 py-3 font-medium text-right">{t.logbook.colVerdict}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {progress.certAttempts.map((att, idx) => {
                  const track = certifications.find((c) => c.id === att.certId);
                  return (
                    <tr key={idx} className="hover:bg-slate-800/30">
                      <td className="px-6 py-3.5 font-medium text-slate-100">
                        <span className="font-mono text-sky-400 mr-2">{track?.code}</span>
                        {track?.title}
                      </td>
                      <td className="px-6 py-3.5 text-slate-400">
                        {att.mode === 'examen' ? t.logbook.modeExamShort : t.logbook.modePracticeShort}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-slate-400 tabular-nums whitespace-nowrap">
                        {att.date}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-right text-slate-100 tabular-nums">
                        {att.scorePercent}% ({att.correctCount}/{att.totalCount})
                      </td>
                      <td className="px-6 py-3.5 font-mono text-right font-semibold">
                        <span className={att.passed ? 'text-emerald-400' : 'text-rose-400'}>
                          {att.passed ? t.certs.passed : t.certs.failed}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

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
  const [confirmReset, setConfirmReset] = useState(false);

  const completedModules = modules.filter(
    (m) => progress.modules[m.id]?.coursePassed && progress.modules[m.id]?.labPassed
  );
  const passedCertIds = new Set(
    progress.certAttempts.filter((a) => a.passed).map((a) => a.certId)
  );

  const currentRank =
    completedModules.length >= 11
      ? 'Analyste SOC L2 Expert Validé'
      : completedModules.length >= 8
      ? 'Analyste SOC L2 Confirmé'
      : completedModules.length >= 5
      ? 'Analyste SOC L1 Opérationnel'
      : completedModules.length >= 2
      ? 'Stagiaire Pré-SOC (Fondations acquises)'
      : 'Stagiaire Niveau 0';

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs text-sky-400">Suivi individuel du stage</div>
          <h1 className="text-3xl font-bold text-slate-50 mt-1">Carnet de Bord Opérationnel</h1>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-rose-300 bg-[#111827] border border-slate-800 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser le stage
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-300">Effacer toute votre progression ?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-md whitespace-nowrap"
              >
                Confirmer
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 text-slate-200 rounded-md whitespace-nowrap"
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">Niveau SOC actuel</div>
          <div className="text-lg font-bold text-slate-50 mt-1.5">{currentRank}</div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">Modules validés (Cours + Labo)</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-400 mt-1">
            {completedModules.length} / {modules.length}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">Certifications blanches réussies</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {passedCertIds.size} / {certifications.length}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-400">Règles KQL / SPL / Sigma validées</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-100 mt-1">
            {opsProgress.passedDetectionIds.length} / {DETECTION_CHALLENGES.length}
          </div>
        </div>
      </div>

      {/* Terrain SOC Operational Readiness Strip */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div>
            <span className="text-slate-400">Garde de Nuit : </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {opsProgress.bestShiftScore !== null ? `${opsProgress.bestShiftScore}%` : 'Non évalué'}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Rapports d’incident : </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.passedTicketIds || []).length}/{INCIDENT_TICKET_SCENARIOS.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Purple Team : </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.completedPurpleIds || []).length}/{PURPLE_TEAM_SCENARIOS.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Threat Hunting : </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.passedHuntIds || []).length}/{THREAT_HUNT_SCENARIOS.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Labos OSCP/CEH/ISO : </span>
            <strong className="font-mono text-slate-100 tabular-nums">
              {(opsProgress.passedCertLabIds || []).length}/3
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Flashcards : </span>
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
          Ouvrir Terrain SOC
        </button>
      </div>

      {/* Idea 4: 6-Axis Competency Radar, Readiness Index & 30/60/90 Roadmap */}
      <CompetencyRadarSection
        modules={modules}
        progress={progress}
        opsProgress={opsProgress}
      />

      <MentorBriefing
        title="Évaluation du tuteur"
        message={
          completedModules.length === 0
            ? 'Aucun module validé pour le moment. Commencez par le Module 01 sur les fondations réseau et validez votre premier contrôle théorique.'
            : completedModules.length < 5
            ? `Vous progressez vers la qualification SOC L1 (${completedModules.length} module(s) validé(s)). Maintenez votre rigueur : ne négligez ni les en-têtes SMTP ni le filtrage SIEM.`
            : completedModules.length < 11
            ? `Qualification SOC L1 atteinte. Poursuivez sur les modules SOC L2 (MITRE ATT&CK, Ransomware, CloudTrail, PCAP Wireshark, Sentinel Entra ID et Threat Intel) et entraînez vos réflexes sur Terrain SOC.`
            : 'Parcours complet SOC L1 et L2 Avancé intégralement validé. Votre profil est prêt pour le terrain, les entretiens techniques et les certifications officielles.'
        }
      />

      {/* Competency Matrix */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">Journal des modules débloqués</h2>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {unlockedCount} / {modules.length} accessibles
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3 font-medium">Module</th>
                <th className="px-6 py-3 font-medium">Phase</th>
                <th className="px-6 py-3 font-medium">Contrôle théorique</th>
                <th className="px-6 py-3 font-medium">Laboratoire réel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {modules.slice(0, unlockedCount).map((m) => {
                const st = progress.modules[m.id];
                return (
                  <tr key={m.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-3.5 font-medium text-slate-100">
                      {String(m.number).padStart(2, '0')}. {m.title}
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 whitespace-nowrap">{m.phase}</td>
                    <td className="px-6 py-3.5 whitespace-nowrap font-mono">
                      {st?.coursePassed ? (
                        <span className="text-emerald-400 inline-flex items-center gap-1.5 tabular-nums">
                          <CheckCircle2 className="w-4 h-4" />
                          Validé ({st.bestQuizScore}%)
                        </span>
                      ) : (
                        <span className="text-amber-300">À valider</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap font-mono">
                      {st?.labPassed ? (
                        <span className="text-emerald-400 inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Validé
                        </span>
                      ) : st?.coursePassed ? (
                        <span className="text-sky-400">Prêt à lancer</span>
                      ) : (
                        <span className="text-slate-500 inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          Verrouillé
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
            {modules.length - unlockedCount} module(s) supplémentaire(s) masqué(s) jusqu’à validation
            complète du module {String(unlockedCount).padStart(2, '0')}.
          </div>
        )}
      </section>

      {/* Certification Exam History */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">
            Historique des examens blancs de certifications
          </h2>
          <button
            type="button"
            onClick={onOpenCertifications}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
          >
            Ouvrir le centre d’examens
          </button>
        </div>

        {progress.certAttempts.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <Award className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-400">
              Aucun examen blanc passé pour le moment (CompTIA A+, SC-900, Security+, CEH, OSCP, CISSP, ISO 27001, AWS, Azure, GCP).
            </p>
            <button
              type="button"
              onClick={onOpenCertifications}
              className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors"
            >
              Lancer mon premier examen blanc
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3 font-medium">Certification</th>
                  <th className="px-6 py-3 font-medium">Mode</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">Score</th>
                  <th className="px-6 py-3 font-medium text-right">Verdict</th>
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
                        {att.mode === 'examen' ? 'Examen blanc' : 'Entraînement'}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-slate-400 tabular-nums whitespace-nowrap">
                        {att.date}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-right text-slate-100 tabular-nums">
                        {att.scorePercent}% ({att.correctCount}/{att.totalCount})
                      </td>
                      <td className="px-6 py-3.5 font-mono text-right font-semibold">
                        <span className={att.passed ? 'text-emerald-400' : 'text-rose-400'}>
                          {att.passed ? 'ADMIS' : 'AJOURNÉ'}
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

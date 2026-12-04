import { useState, useEffect, useMemo } from 'react';
import { SOC_CURRICULUM } from './data/curriculum';
import { CERTIFICATION_TRACKS } from './data/certifications';
import { CertAttemptRecord, OpsProgress, TraineeProgress } from './types/soc';
import { TopBar, AppTab } from './components/TopBar';
import { CurriculumView } from './components/CurriculumView';
import { CourseView } from './components/CourseView';
import { LabWorkspace } from './components/labs/LabWorkspace';
import { CertificationsView } from './components/CertificationsView';
import { LogbookView } from './components/LogbookView';
import { TerrainSocView } from './components/ops/TerrainSocView';
import { SecurityPortalView } from './components/SecurityPortalView';
import { Lock, BookOpen } from 'lucide-react';
import {
  DEFAULT_OPS,
  DEFAULT_PROGRESS,
  clampPercent,
  clearSafeProgress,
  loadSafeProgress,
  sanitizeProgress,
  saveSafeProgress
} from './utils/progressSecurity';
import {
  AuthSessionState,
  fetchServerProgress,
  fetchSession,
  saveServerProgress
} from './utils/apiClient';

export default function App() {
  const [progress, setProgress] = useState<TraineeProgress>(loadSafeProgress);
  const [activeTab, setActiveTab] = useState<AppTab>('parcours');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [subView, setSubView] = useState<'list' | 'course' | 'lab'>('list');
  const [session, setSession] = useState<AuthSessionState>({
    authenticated: false,
    user: null,
    adminClaimed: false,
    envAdminPasscodeConfigured: false,
    serverAvailable: true
  });

  const opsProgress: OpsProgress = progress.ops || DEFAULT_OPS;

  const syncProgressFromServer = async () => {
    try {
      const remote = await fetchServerProgress();
      if (remote.progress) {
        const sanitized = sanitizeProgress(remote.progress);
        setProgress(sanitized);
      }
    } catch {
      // Fall back to sanitized local progress safely
    }
  };

  useEffect(() => {
    fetchSession().then((sess) => {
      setSession(sess);
      if (sess.authenticated) {
        syncProgressFromServer();
      }
    });
  }, []);

  useEffect(() => {
    saveSafeProgress(progress);
    if (session.authenticated) {
      saveServerProgress(progress).catch(() => {
        // Best-effort server sync; local copy remains sanitized
      });
    }
  }, [progress, session.authenticated]);

  // Strict Gating: Module N+1 is unlocked ONLY if Module N has BOTH coursePassed AND labPassed
  const unlockedCount = useMemo(() => {
    let unlocked = 1;
    for (let i = 0; i < SOC_CURRICULUM.length - 1; i++) {
      const st = progress.modules[SOC_CURRICULUM[i].id];
      if (st?.coursePassed && st?.labPassed) {
        unlocked = i + 2;
      } else {
        break;
      }
    }
    return unlocked;
  }, [progress.modules]);

  const currentFrontierModule =
    SOC_CURRICULUM[Math.min(unlockedCount - 1, SOC_CURRICULUM.length - 1)];

  const activeModule = useMemo(() => {
    if (!selectedModuleId) return currentFrontierModule;
    const idx = SOC_CURRICULUM.findIndex((m) => m.id === selectedModuleId);
    if (idx === -1 || idx >= unlockedCount) return currentFrontierModule;
    return SOC_CURRICULUM[idx];
  }, [selectedModuleId, unlockedCount, currentFrontierModule]);

  const handleOpenCourse = (moduleId: string) => {
    const idx = SOC_CURRICULUM.findIndex((m) => m.id === moduleId);
    if (idx === -1 || idx >= unlockedCount) return;
    setSelectedModuleId(moduleId);
    setActiveTab('parcours');
    setSubView('course');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (moduleId: string) => {
    const idx = SOC_CURRICULUM.findIndex((m) => m.id === moduleId);
    if (idx === -1 || idx >= unlockedCount) return;
    const modState = progress.modules[moduleId];
    if (!modState?.coursePassed) return;
    setSelectedModuleId(moduleId);
    setActiveTab('labo');
    setSubView('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab === 'parcours') {
      setSubView('list');
    } else if (tab === 'labo') {
      setSelectedModuleId(currentFrontierModule.id);
      setSubView('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeActive = () => {
    const frontierState = progress.modules[currentFrontierModule.id];
    if (frontierState?.coursePassed && !frontierState?.labPassed) {
      handleOpenLab(currentFrontierModule.id);
    } else {
      handleOpenCourse(currentFrontierModule.id);
    }
  };

  const handlePassCourse = (moduleId: string, scorePercent: number) => {
    const idx = SOC_CURRICULUM.findIndex((m) => m.id === moduleId);
    if (idx === -1 || idx >= unlockedCount) return;
    const safeScore = clampPercent(scorePercent);
    setProgress((prev) => {
      const existing = prev.modules[moduleId];
      return {
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: {
            coursePassed: true,
            bestQuizScore: Math.max(existing?.bestQuizScore || 0, safeScore),
            labPassed: existing?.labPassed || false,
            completedAt: existing?.completedAt
          }
        }
      };
    });
  };

  const handlePassLab = (moduleId: string) => {
    const idx = SOC_CURRICULUM.findIndex((m) => m.id === moduleId);
    if (idx === -1 || idx >= unlockedCount) return;
    setProgress((prev) => {
      const existing = prev.modules[moduleId];
      if (!existing?.coursePassed) return prev;
      return {
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: {
            coursePassed: true,
            bestQuizScore: clampPercent(existing.bestQuizScore),
            labPassed: true,
            completedAt: new Date().toISOString()
          }
        }
      };
    });
  };

  const handleRecordCertAttempt = (record: CertAttemptRecord) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      const mergedMissed = Array.from(
        new Set([...prevOps.missedCertQuestionIds, ...(record.missedQuestionIds || [])])
      ).slice(0, 500);
      return {
        ...prev,
        certAttempts: [record, ...prev.certAttempts].slice(0, 100),
        ops: {
          ...prevOps,
          missedCertQuestionIds: mergedMissed
        }
      };
    });
  };

  const handleCompleteShift = (scorePercent: number) => {
    const safeScore = clampPercent(scorePercent);
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      return {
        ...prev,
        ops: {
          ...prevOps,
          shiftsCompleted: prevOps.shiftsCompleted + 1,
          bestShiftScore:
            prevOps.bestShiftScore === null
              ? safeScore
              : Math.max(prevOps.bestShiftScore, safeScore)
        }
      };
    });
  };

  const handlePassDetection = (challengeId: string) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      if (prevOps.passedDetectionIds.includes(challengeId)) return prev;
      return {
        ...prev,
        ops: {
          ...prevOps,
          passedDetectionIds: [...prevOps.passedDetectionIds, challengeId]
        }
      };
    });
  };

  const handleCompleteInterview = (scorePercent: number) => {
    const safeScore = clampPercent(scorePercent);
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      return {
        ...prev,
        ops: {
          ...prevOps,
          interviewsCompleted: prevOps.interviewsCompleted + 1,
          bestInterviewScore:
            prevOps.bestInterviewScore === null
              ? safeScore
              : Math.max(prevOps.bestInterviewScore, safeScore)
        }
      };
    });
  };

  const handleToggleFlashcard = (cardId: string) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      const exists = prevOps.masteredFlashcardIds.includes(cardId);
      return {
        ...prev,
        ops: {
          ...prevOps,
          masteredFlashcardIds: exists
            ? prevOps.masteredFlashcardIds.filter((id) => id !== cardId)
            : [...prevOps.masteredFlashcardIds, cardId]
        }
      };
    });
  };

  const handlePassTicket = (ticketId: string) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      const current = prevOps.passedTicketIds || [];
      if (current.includes(ticketId)) return prev;
      return {
        ...prev,
        ops: { ...prevOps, passedTicketIds: [...current, ticketId] }
      };
    });
  };

  const handleCompletePurple = (scenarioId: string) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      const current = prevOps.completedPurpleIds || [];
      if (current.includes(scenarioId)) return prev;
      return {
        ...prev,
        ops: { ...prevOps, completedPurpleIds: [...current, scenarioId] }
      };
    });
  };

  const handlePassCertLab = (labId: string) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      const current = prevOps.passedCertLabIds || [];
      if (current.includes(labId)) return prev;
      return {
        ...prev,
        ops: { ...prevOps, passedCertLabIds: [...current, labId] }
      };
    });
  };

  const handlePassHunt = (huntId: string) => {
    setProgress((prev) => {
      const prevOps = prev.ops || DEFAULT_OPS;
      const current = prevOps.passedHuntIds || [];
      if (current.includes(huntId)) return prev;
      return {
        ...prev,
        ops: { ...prevOps, passedHuntIds: [...current, huntId] }
      };
    });
  };

  const handleResetProgress = () => {
    clearSafeProgress();
    setProgress(DEFAULT_PROGRESS);
    setSelectedModuleId(null);
    setActiveTab('parcours');
    setSubView('list');
  };

  const activeModProgress = progress.modules[activeModule.id];
  const frontierState = progress.modules[currentFrontierModule.id];
  const frontierNum = String(currentFrontierModule.number).padStart(2, '0');
  const activeNum = String(activeModule.number).padStart(2, '0');
  const resumeLabel =
    frontierState?.coursePassed && !frontierState?.labPassed
      ? `Labo ${frontierNum}`
      : `Module ${frontierNum}`;

  return (
    <div className="min-h-screen bg-[#0B0F17] text-[#E6EDF3] flex flex-col">
      <TopBar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onResumeActive={handleResumeActive}
        resumeLabel={`Reprendre ${resumeLabel}`}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'parcours' && subView === 'list' && (
          <CurriculumView
            modules={SOC_CURRICULUM}
            progress={progress}
            unlockedCount={unlockedCount}
            onOpenCourse={handleOpenCourse}
            onOpenLab={handleOpenLab}
            onOpenCertifications={() => handleNavigate('certifications')}
          />
        )}

        {activeTab === 'parcours' && subView === 'course' && (
          <CourseView
            module={activeModule}
            coursePassed={Boolean(activeModProgress?.coursePassed)}
            bestQuizScore={activeModProgress?.bestQuizScore || 0}
            onPassCourse={(score) => handlePassCourse(activeModule.id, score)}
            onBackToCurriculum={() => setSubView('list')}
            onGoToLab={() => handleOpenLab(activeModule.id)}
          />
        )}

        {activeTab === 'labo' && (
          activeModProgress?.coursePassed ? (
            <LabWorkspace
              key={activeModule.id}
              module={activeModule}
              alreadyPassed={Boolean(activeModProgress?.labPassed)}
              hasNextModule={activeModule.number < SOC_CURRICULUM.length}
              onPassLab={() => handlePassLab(activeModule.id)}
              onBackToCourse={() => handleOpenCourse(activeModule.id)}
              onGoNextModule={() => {
                const nextMod = SOC_CURRICULUM[activeModule.number];
                if (nextMod) {
                  setSelectedModuleId(nextMod.id);
                  setActiveTab('parcours');
                  setSubView('course');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          ) : (
            <div className="max-w-2xl mx-auto bg-[#111827] border border-slate-800 rounded-xl p-8 text-center space-y-4 mt-8">
              <div className="w-12 h-12 rounded-xl bg-[#0B0F17] border border-slate-800 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-50">
                Labo {activeNum} verrouillé par le Maître de Stage
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Vous devez d’abord suivre le cours du Module {activeNum} ({activeModule.title}) et
                réussir le contrôle théorique (minimum {activeModule.passScorePercent}%) avant d’accéder
                à la simulation pratique.
              </p>
              <button
                type="button"
                onClick={() => handleOpenCourse(activeModule.id)}
                className="px-5 py-2.5 text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                Ouvrir le cours du Module {activeNum}
              </button>
            </div>
          )
        )}

        {activeTab === 'terrain' && (
          <TerrainSocView
            opsProgress={opsProgress}
            onCompleteShift={handleCompleteShift}
            onPassDetection={handlePassDetection}
            onCompleteInterview={handleCompleteInterview}
            onToggleFlashcard={handleToggleFlashcard}
            onPassTicket={handlePassTicket}
            onCompletePurple={handleCompletePurple}
            onPassCertLab={handlePassCertLab}
            onPassHunt={handlePassHunt}
          />
        )}

        {activeTab === 'certifications' && (
          <CertificationsView
            tracks={CERTIFICATION_TRACKS}
            attempts={progress.certAttempts}
            onRecordAttempt={handleRecordCertAttempt}
          />
        )}

        {activeTab === 'carnet' && (
          <LogbookView
            modules={SOC_CURRICULUM}
            certifications={CERTIFICATION_TRACKS}
            progress={progress}
            opsProgress={opsProgress}
            unlockedCount={unlockedCount}
            onResetProgress={handleResetProgress}
            onOpenCertifications={() => handleNavigate('certifications')}
            onOpenTerrain={() => handleNavigate('terrain')}
          />
        )}

        {activeTab === 'securite' && (
          <SecurityPortalView
            session={session}
            onSessionChange={setSession}
            onAfterLoginSync={syncProgressFromServer}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Bastion SOC — Académie opérationnelle Analyste SOC L1 &amp; L2</span>
          <span>
            {session.authenticated && session.user
              ? `Connecté : ${session.user.displayName} (synchronisé en base sécurisée)`
              : 'Progression sauvegardée localement · Connectez-vous pour synchroniser'}
          </span>
        </div>
      </footer>
    </div>
  );
}

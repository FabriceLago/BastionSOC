import { useState, useEffect, useMemo } from 'react';
import { SOC_CURRICULUM } from './data/curriculum';
import { CERTIFICATION_TRACKS } from './data/certifications';
import { CertAttemptRecord, TraineeProgress } from './types/soc';
import { TopBar, AppTab } from './components/TopBar';
import { CurriculumView } from './components/CurriculumView';
import { CourseView } from './components/CourseView';
import { LabWorkspace } from './components/labs/LabWorkspace';
import { CertificationsView } from './components/CertificationsView';
import { LogbookView } from './components/LogbookView';
import { Lock, BookOpen } from 'lucide-react';

const STORAGE_KEY = 'bastion_soc_progress_v1';

const DEFAULT_PROGRESS: TraineeProgress = {
  modules: {},
  certAttempts: []
};

function loadProgress(): TraineeProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as TraineeProgress;
    return {
      modules: parsed.modules || {},
      certAttempts: Array.isArray(parsed.certAttempts) ? parsed.certAttempts : []
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<TraineeProgress>(loadProgress);
  const [activeTab, setActiveTab] = useState<AppTab>('parcours');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [subView, setSubView] = useState<'list' | 'course' | 'lab'>('list');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Strict Gating: Count how many modules are unlocked (module 1 is always unlocked;
  // module N+1 is unlocked ONLY if module N has BOTH coursePassed AND labPassed)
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

  const currentFrontierModule = SOC_CURRICULUM[Math.min(unlockedCount - 1, SOC_CURRICULUM.length - 1)];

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
    setProgress((prev) => {
      const existing = prev.modules[moduleId];
      return {
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: {
            coursePassed: true,
            bestQuizScore: Math.max(existing?.bestQuizScore || 0, scorePercent),
            labPassed: existing?.labPassed || false,
            completedAt: existing?.completedAt
          }
        }
      };
    });
  };

  const handlePassLab = (moduleId: string) => {
    setProgress((prev) => {
      const existing = prev.modules[moduleId];
      return {
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: {
            coursePassed: true,
            bestQuizScore: existing?.bestQuizScore || 100,
            labPassed: true,
            completedAt: new Date().toISOString()
          }
        }
      };
    });
  };

  const handleRecordCertAttempt = (record: CertAttemptRecord) => {
    setProgress((prev) => ({
      ...prev,
      certAttempts: [record, ...prev.certAttempts]
    }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    setSelectedModuleId(null);
    setActiveTab('parcours');
    setSubView('list');
  };

  const activeModProgress = progress.modules[activeModule.id];
  const frontierState = progress.modules[currentFrontierModule.id];
  const resumeLabel =
    frontierState?.coursePassed && !frontierState?.labPassed
      ? `Labo 0${currentFrontierModule.number}`
      : `Module 0${currentFrontierModule.number}`;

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
                Labo 0{activeModule.number} verrouillé par le Maître de Stage
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Vous devez d’abord suivre le cours du Module 0{activeModule.number} ({activeModule.title}) et
                réussir le contrôle théorique (minimum {activeModule.passScorePercent}%) avant d’accéder
                à la simulation pratique.
              </p>
              <button
                type="button"
                onClick={() => handleOpenCourse(activeModule.id)}
                className="px-5 py-2.5 text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                Ouvrir le cours du Module 0{activeModule.number}
              </button>
            </div>
          )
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
            unlockedCount={unlockedCount}
            onResetProgress={handleResetProgress}
            onOpenCertifications={() => handleNavigate('certifications')}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Bastion SOC — Académie opérationnelle Analyste SOC L1 &amp; L2</span>
          <span>Progression sauvegardée localement sur cet appareil</span>
        </div>
      </footer>
    </div>
  );
}

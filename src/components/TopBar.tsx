import React from 'react';

export type AppTab = 'parcours' | 'labo' | 'terrain' | 'certifications' | 'carnet' | 'securite';

interface TopBarProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  onResumeActive: () => void;
  resumeLabel: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onNavigate,
  onResumeActive,
  resumeLabel
}) => {
  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'parcours', label: 'Parcours SOC' },
    { id: 'labo', label: 'Labo Actif' },
    { id: 'terrain', label: 'Terrain SOC' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'carnet', label: 'Carnet de Bord' },
    { id: 'securite', label: 'Compte & Sécurité' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0F17]/95 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('parcours')}
          className="font-display text-lg font-bold tracking-tight text-slate-50 hover:text-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
        >
          Bastion SOC
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-slate-50 border-sky-400'
                    : 'text-slate-400 border-transparent hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onResumeActive}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {resumeLabel}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center justify-around border-t border-slate-800/80 px-2 py-2 bg-[#0B0F17]"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                isActive ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};

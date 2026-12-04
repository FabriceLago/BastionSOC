import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS, useI18n } from '../i18n/I18nContext';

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
  const { lang, setLang, t } = useI18n();

  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'parcours', label: t.nav.parcours },
    { id: 'labo', label: t.nav.labo },
    { id: 'terrain', label: t.nav.terrain },
    { id: 'certifications', label: t.nav.certifications },
    { id: 'carnet', label: t.nav.carnet },
    { id: 'securite', label: t.nav.securite }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0F17]/95 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('parcours')}
          className="font-display text-lg font-bold tracking-tight text-slate-50 hover:text-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
        >
          Bastion SOC
        </button>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav aria-label={t.nav.mainAria} className="hidden md:flex items-center gap-5 lg:gap-6">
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

        {/* Zone 3: Language Switcher + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label={t.nav.languageAria}
            className="inline-flex items-center bg-[#111827] border border-slate-800 rounded-lg p-0.5"
          >
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 shrink-0 hidden sm:block" />
            {LANGUAGE_OPTIONS.map((opt) => {
              const selected = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  title={opt.nativeName}
                  aria-pressed={selected}
                  className={`px-2 py-1 text-[11px] font-mono font-semibold rounded-md transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onResumeActive}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {resumeLabel}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label={t.nav.mobileAria}
        className="flex md:hidden items-center justify-around border-t border-slate-800/80 px-2 py-2 bg-[#0B0F17] overflow-x-auto"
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

import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  Globe,
  Home,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
  Utensils,
  X,
} from 'lucide-react';
import { GLOBAL_SEARCH_INDEX, PAGES, UI_COPY } from '../data/content';
import type { PageId } from '../types/healthylife';
import { useApp } from '../context/AppContext';
import { HealthyLifeLogoMark } from './NavbarDesktop';

export function NavbarMobile() {
  const {
    currentPage,
    navigate,
    refreshCurrentPage,
    language,
    setLanguage,
    setSettingsOpen,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [query, setQuery] = useState('');

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_SEARCH_INDEX.slice(0, 10);
    return GLOBAL_SEARCH_INDEX.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.subtitle.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query]);

  const primaryTabs: Array<{ id: PageId; label: string; icon: typeof Home }> = [
    { id: 'home', label: language === 'kn' ? 'ಮುಖಪುಟ' : 'Home', icon: Home },
    { id: 'nutrition', label: language === 'kn' ? 'ಆಹಾರ' : 'Nutrition', icon: Utensils },
    { id: 'yoga', label: language === 'kn' ? 'ಯೋಗ' : 'Yoga', icon: Compass },
    { id: 'dashboard', label: language === 'kn' ? 'ಅಂಕಿಅಂಶ' : 'Dashboard', icon: BarChart3 },
  ];

  const remainingPages = PAGES.filter(
    (p) => !['home', 'nutrition', 'yoga', 'dashboard'].includes(p.id)
  );

  const isMoreActive = remainingPages.some((p) => p.id === currentPage);

  return (
    <>
      {/* Compact Mobile Top Header (52px) */}
      <header className="flex md:hidden fixed top-0 inset-x-0 z-50 h-[52px] bg-white/95 dark:bg-[#101A16]/95 backdrop-blur-md border-b border-[#E3ECE6] dark:border-neutral-800 px-3.5 items-center justify-between no-print">
        <button
          type="button"
          onClick={refreshCurrentPage}
          className="flex items-center gap-2 py-1"
          aria-label="Refresh HealthyLife page"
        >
          <HealthyLifeLogoMark size={26} />
          <span className="font-display text-base font-bold text-[#1B6B4A] dark:text-[#79D49A]">
            HealthyLife
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open mobile search"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Compact Mobile Bottom Navigation Bar (56px; total sticky 108px / 844px = 12.8% < 15%) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="flex md:hidden fixed bottom-0 inset-x-0 z-50 h-14 bg-white/95 dark:bg-[#101A16]/95 backdrop-blur-md border-t border-[#E3ECE6] dark:border-neutral-800 px-1 items-center justify-around no-print"
      >
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentPage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMoreOpen(false);
                navigate(tab.id);
              }}
              className={`flex flex-col items-center justify-center min-w-[58px] h-11 rounded-xl text-[11px] font-medium transition-colors ${
                active
                  ? 'text-[#1B6B4A] dark:text-[#79D49A] bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/25'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
              <span className="leading-none">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          aria-expanded={moreOpen}
          className={`flex flex-col items-center justify-center min-w-[58px] h-11 rounded-xl text-[11px] font-medium transition-colors ${
            isMoreActive || moreOpen
              ? 'text-[#1B6B4A] dark:text-[#79D49A] bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/25'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          <MoreHorizontal className="w-4 h-4 mb-0.5" aria-hidden="true" />
          <span className="leading-none">{UI_COPY[language].more}</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet for Remaining 8 Pages */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-[70] flex flex-col justify-end bg-black/45">
          <div className="bg-white dark:bg-[#131E1A] rounded-t-3xl border-t border-[#DCE7DF] dark:border-neutral-800 p-5 pb-20 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#202B25] dark:text-[#EDF4F0]">
                More HealthyLife Modules
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close more menu"
                className="w-9 h-9 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {remainingPages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    navigate(p.id);
                    setMoreOpen(false);
                  }}
                  className={`p-3.5 rounded-2xl text-left border transition-colors ${
                    currentPage === p.id
                      ? 'border-[#1B6B4A] bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/30'
                      : 'border-[#E3ECE6] dark:border-neutral-800 bg-[#F5F7F5] dark:bg-[#182520]'
                  }`}
                >
                  <div className="font-mono text-xs text-[#1B6B4A] dark:text-[#79D49A]">{p.number}</div>
                  <div className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0] mt-0.5">
                    {p.label[language]}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Mobile Search Overlay */}
      {searchOpen && (
        <div className="md:hidden fixed inset-0 z-[80] bg-white dark:bg-[#0D1512] flex flex-col">
          <div className="p-3.5 border-b border-[#E3ECE6] dark:border-neutral-800 flex items-center gap-2">
            <Search className="w-5 h-5 text-[#1B6B4A]" aria-hidden="true" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={UI_COPY[language].searchPlaceholder}
              aria-label="Search HealthyLife"
              className="flex-1 bg-transparent text-base text-[#202B25] dark:text-[#EDF4F0] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setQuery('');
              }}
              aria-label="Close mobile search"
              className="w-10 h-10 rounded-lg flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800">
            {searchResults.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                  if (item.action === 'open-settings') setSettingsOpen(true);
                  else navigate(item.targetPage);
                }}
                className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 active:bg-[#E5F5EA]"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0]">
                    {item.title}
                  </div>
                  <div className="text-xs text-neutral-500 truncate mt-0.5">{item.subtitle}</div>
                </div>
                <span className="text-xs font-medium text-[#1B6B4A] shrink-0">{item.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Hamburger Navigation Drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-[80] flex bg-black/45">
          <div className="w-[84%] max-w-xs bg-white dark:bg-[#131E1A] h-full flex flex-col shadow-2xl">
            <div className="p-4 border-b border-[#E3ECE6] dark:border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HealthyLifeLogoMark size={26} />
                <span className="font-display font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                  HealthyLife
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="w-9 h-9 rounded-lg flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {PAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    navigate(p.id);
                    setDrawerOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-3 text-sm font-medium ${
                    currentPage === p.id
                      ? 'bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/35 dark:text-[#79D49A]'
                      : 'text-[#202B25] dark:text-neutral-200'
                  }`}
                >
                  <span className="font-mono text-xs opacity-60">{p.number}</span>
                  <span>{p.label[language]}</span>
                </button>
              ))}
            </div>

            <div className="p-3 border-t border-[#E3ECE6] dark:border-neutral-800 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
                className="py-2.5 px-3 rounded-xl bg-[#F5F7F5] dark:bg-neutral-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Globe className="w-4 h-4 text-[#1B6B4A]" />
                {language === 'en' ? 'ಕನ್ನಡ' : 'English'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setSettingsOpen(true);
                }}
                className="py-2.5 px-3 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Settings className="w-4 h-4" />
                {UI_COPY[language].settings}
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss drawer overlay"
            className="flex-1"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Compass,
  Globe,
  Home,
  LayoutGrid,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import { GLOBAL_SEARCH_INDEX, PAGES, UI_COPY } from '../data/content';
import { useApp } from '../context/AppContext';

export function HealthyLifeLogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill="#1B6B4A" />
      <path
        d="M11 23.5C11 16.5 16.5 11 25.5 10.5C25 19.5 19.5 25 12.5 25C11.9 25 11.4 24.9 11 24.8V23.5Z"
        fill="#55B77A"
      />
      <path
        d="M11.5 24.5C14.5 20.5 18 17.5 22.5 14.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24" r="2.2" fill="#E5F5EA" />
    </svg>
  );
}

export function NavbarDesktop() {
  const {
    currentPage,
    canGoBack,
    navigate,
    goBack,
    refreshCurrentPage,
    language,
    setLanguage,
    setSettingsOpen,
    notifications,
    markAllNotificationsRead,
    workspaceConnected,
    workspaceUser,
  } = useApp();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [modulesOpen, setModulesOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const modulesRef = useRef<HTMLDivElement>(null);
  const notifsRef = useRef<HTMLDivElement>(null);

  const activeMeta = PAGES.find((p) => p.id === currentPage) || PAGES[0];
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (modulesRef.current && !modulesRef.current.contains(e.target as Node)) {
        setModulesOpen(false);
      }
      if (notifsRef.current && !notifsRef.current.contains(e.target as Node)) {
        setNotifsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_SEARCH_INDEX.slice(0, 8);
    return GLOBAL_SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  const handleSelectResult = (item: (typeof GLOBAL_SEARCH_INDEX)[number]) => {
    setQuery('');
    setSearchFocused(false);
    if (item.action === 'open-settings') {
      setSettingsOpen(true);
      return;
    }
    navigate(item.targetPage);
  };

  return (
    <header className="hidden md:flex fixed top-0 inset-x-0 z-50 h-16 bg-white/95 dark:bg-[#101A16]/95 backdrop-blur-md border-b border-[#E3ECE6] dark:border-neutral-800 px-5 items-center justify-between gap-4 no-print">
      {/* LEFT: Logo (refreshes active view) + Browser Back + Home + Yoga & Fitness + All 12 Pages Menu */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={refreshCurrentPage}
          title="Refresh current HealthyLife view"
          className="flex items-center gap-2.5 pr-2 py-1 rounded-lg hover:bg-[#E5F5EA]/60 dark:hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-[#1B6B4A]"
        >
          <HealthyLifeLogoMark size={30} />
          <span className="font-display text-lg font-bold tracking-tight text-[#1B6B4A] dark:text-[#79D49A] whitespace-nowrap">
            HealthyLife
          </span>
        </button>

        <div className="h-5 w-px bg-[#DCE7DF] dark:bg-neutral-800 mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={goBack}
          disabled={!canGoBack}
          aria-label="Go back to previous page"
          className="p-2 rounded-lg text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <nav className="flex items-center gap-1" aria-label="Primary desktop navigation">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              currentPage === 'home'
                ? 'bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A]'
                : 'text-[#202B25] dark:text-neutral-300 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800'
            }`}
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'kn' ? 'ಮುಖಪುಟ' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('yoga')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              currentPage === 'yoga'
                ? 'bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A]'
                : 'text-[#202B25] dark:text-neutral-300 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800'
            }`}
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'kn' ? 'ಯೋಗ ಮತ್ತು ಫಿಟ್‌ನೆಸ್' : 'Yoga & Fitness'}</span>
          </button>

          {/* All 12 Pages Browser App Switcher */}
          <div className="relative" ref={modulesRef}>
            <button
              type="button"
              onClick={() => setModulesOpen((v) => !v)}
              aria-expanded={modulesOpen}
              aria-haspopup="menu"
              className="px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5 border border-[#DCE7DF] dark:border-neutral-700"
            >
              <LayoutGrid className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A]" aria-hidden="true" />
              <span className="max-w-[140px] truncate">
                {activeMeta.number}. {activeMeta.shortLabel[language]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </button>

            {modulesOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-[540px] rounded-2xl bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 shadow-2xl p-3 grid grid-cols-2 gap-1.5 z-50"
              >
                <div className="col-span-2 px-2.5 py-1.5 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 border-b border-neutral-100 dark:border-neutral-800 mb-1">
                  <span>{UI_COPY[language].allModules}</span>
                  <span className="font-mono">12 Independent Views</span>
                </div>
                {PAGES.map((page) => {
                  const isActive = page.id === currentPage;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate(page.id);
                        setModulesOpen(false);
                      }}
                      className={`text-left px-3 py-2 rounded-xl transition-colors ${
                        isActive
                          ? 'bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/35 dark:text-[#79D49A]'
                          : 'hover:bg-[#F5F7F5] dark:hover:bg-neutral-800/80 text-[#202B25] dark:text-neutral-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs opacity-60">{page.number}</span>
                        <span className="text-sm font-semibold truncate">{page.label[language]}</span>
                      </div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                        {page.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* CENTER: Large Browser-Style Omnibox Search */}
      <div className="relative flex-1 max-w-xl" ref={searchRef}>
        <div
          className={`flex items-center gap-2.5 h-10 px-3.5 rounded-full border transition-all ${
            searchFocused
              ? 'bg-white dark:bg-[#182620] border-[#1B6B4A] ring-2 ring-[#55B77A]/25'
              : 'bg-[#F5F7F5] dark:bg-[#16231D] border-[#DCE7DF] dark:border-neutral-800 hover:border-[#55B77A]'
          }`}
        >
          <Search className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A] shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchFocused(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults.length > 0) {
                e.preventDefault();
                handleSelectResult(searchResults[0]);
              } else if (e.key === 'Escape') {
                setSearchFocused(false);
              }
            }}
            placeholder={UI_COPY[language].searchPlaceholder}
            aria-label="Search HealthyLife pages, nutrition, yoga, recipes, resources, and settings"
            className="w-full bg-transparent text-sm text-[#202B25] dark:text-[#EDF4F0] placeholder:text-neutral-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchFocused && (
          <div
            role="listbox"
            aria-label="Search suggestions"
            className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 shadow-2xl overflow-hidden z-50"
          >
            {searchResults.length === 0 ? (
              <div className="p-4 text-sm text-neutral-500 text-center">
                No matching topics or modules found for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800/70 max-h-[380px] overflow-y-auto">
                {searchResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectResult(item)}
                      className="w-full px-4 py-2.5 text-left hover:bg-[#E5F5EA]/60 dark:hover:bg-neutral-800/80 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#202B25] dark:text-[#EDF4F0] truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                          {item.subtitle}
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[#1B6B4A] dark:text-[#79D49A] shrink-0">
                        {item.category}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* RIGHT: Notifications, Language Switcher, Settings, Profile / Admin */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notifsRef}>
          <button
            type="button"
            onClick={() => {
              setNotifsOpen((v) => !v);
              markAllNotificationsRead();
            }}
            aria-label="Open notifications"
            className="relative p-2 rounded-lg text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1B6B4A] dark:bg-[#55B77A]" />
            )}
          </button>

          {notifsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                <span className="font-display text-sm font-semibold">{UI_COPY[language].notifications}</span>
                <span className="text-xs text-neutral-500">{notifications.length} items</span>
              </div>
              <div className="mt-2 space-y-1.5 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (n.targetPage) navigate(n.targetPage);
                      setNotifsOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#F5F7F5] dark:hover:bg-neutral-800 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                        {n.title}
                      </span>
                      <span className="text-[11px] text-neutral-400">{n.time}</span>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1 leading-relaxed">
                      {n.body}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Language Toggle (English / Kannada) */}
        <button
          type="button"
          onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
          aria-label="Switch language between English and Kannada"
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800 border border-[#DCE7DF] dark:border-neutral-700 flex items-center gap-1.5 whitespace-nowrap transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-[#1B6B4A] dark:text-[#79D49A]" aria-hidden="true" />
          <span>{language === 'en' ? 'EN / ಕನ್ನಡ' : 'ಕನ್ನಡ / EN'}</span>
        </button>

        {/* Settings Drawer Trigger */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open HealthyLife settings"
          className="p-2 rounded-lg text-[#202B25] dark:text-neutral-200 hover:bg-[#F5F7F5] dark:hover:bg-neutral-800 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Profile / Admin Button */}
        <button
          type="button"
          onClick={() => navigate('admin')}
          aria-label="Open Administrator Panel"
          className={`pl-2 pr-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            currentPage === 'admin'
              ? 'bg-[#1B6B4A] text-white'
              : 'bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A] hover:bg-[#D5EEDD]'
          }`}
        >
          {workspaceConnected ? (
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span className="max-w-[96px] truncate">
            {workspaceConnected && workspaceUser?.displayName
              ? workspaceUser.displayName.split(' ')[0]
              : 'Admin'}
          </span>
          <UserCircle2 className="w-4 h-4 opacity-80" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

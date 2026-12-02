import { useState, useMemo, useEffect } from 'react';
import {
  Map as MapIcon,
  Clock,
  List as ListIcon,
  Search,
  RotateCcw,
  HeartHandshake,
  ShieldCheck,
  GraduationCap,
  Users,
  ArrowUp,
  Anchor,
  Church,
  Home,
  Compass,
  Globe2,
  Building2,
} from 'lucide-react';
import type { Language, MissionCountry, ProvinceId } from './types/mission';
import { MISSIONS } from './data/missions';
import { MISSION_WORKS } from './data/works';
import { PROVINCES } from './data/provinces';
import { LANGUAGES, UI_TEXT } from './i18n/translations';
import { Header } from './components/Header';
import { InteractiveMap } from './components/InteractiveMap';
import { TimelineView } from './components/TimelineView';
import { ListView } from './components/ListView';
import { WorksView } from './components/WorksView';
import { CountryModal } from './components/CountryModal';
import { WelcomeSplash } from './components/WelcomeSplash';

type ViewMode = 'map' | 'timeline' | 'list' | 'works';
type StatusFilter = 'all' | 'active' | 'historical';

function getInitialLanguage(): Language {
  const pathSeg = window.location.pathname.split('/').filter(Boolean)[0]?.toLowerCase();
  if (pathSeg === 'pt' || pathSeg === 'es' || pathSeg === 'en' || pathSeg === 'it') {
    return pathSeg;
  }
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get('lang')?.toLowerCase();
  if (qLang === 'pt' || qLang === 'es' || qLang === 'en' || qLang === 'it') {
    return qLang;
  }
  const nav = navigator.language.slice(0, 2).toLowerCase();
  if (nav === 'es' || nav === 'en' || nav === 'it') {
    return nav;
  }
  return 'pt';
}

export function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [selectedProvince, setSelectedProvince] = useState<ProvinceId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxYear, setMaxYear] = useState<number>(2025);
  const [selectedCountry, setSelectedCountry] = useState<MissionCountry | null>(null);
  const [showWelcome, setShowWelcome] = useState<boolean>(true);

  const t = UI_TEXT[language];

  useEffect(() => {
    const langObj = LANGUAGES.find((l) => l.code === language);
    if (langObj) {
      document.documentElement.lang = langObj.htmlLang;
    }
    document.title = `${t.siteTitle} | 140`;
  }, [language, t.siteTitle]);

  useEffect(() => {
    const onPopState = () => {
      setLanguage(getInitialLanguage());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleChangeLanguage = (nextLang: Language) => {
    setLanguage(nextLang);
    const targetPath = `/${nextLang}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const filteredMissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MISSIONS.filter((m) => {
      if (m.foundationYear > maxYear) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (
        selectedProvince !== 'all' &&
        m.provinceId !== selectedProvince &&
        m.secondaryProvinceId !== selectedProvince
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          m.name[language],
          m.provinceLabel[language],
          m.cityOrHighlight[language],
          String(m.foundationDisplay),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [language, selectedProvince, statusFilter, searchQuery, maxYear]);

  const hasActiveFilters =
    selectedProvince !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    maxYear !== 2025;

  const resetFilters = () => {
    setSelectedProvince('all');
    setStatusFilter('all');
    setSearchQuery('');
    setMaxYear(2025);
  };

  const statsItems = [
    { value: '546.429', label: t.stats.migrantsWelcomed, icon: Users },
    { value: '70.588', label: t.stats.seafarersAssisted, icon: Anchor },
    { value: '136', label: t.stats.parishesMissions, icon: Church },
    { value: '52', label: t.stats.migrantHouses, icon: Home },
    { value: '16', label: t.stats.stellaMaris, icon: Compass },
    { value: '35', label: t.stats.activeCountries, icon: Globe2 },
  ];

  const pillars = [
    {
      icon: HeartHandshake,
      color: '#013375',
      title: t.pillars.welcome.title,
      desc: t.pillars.welcome.desc,
    },
    {
      icon: ShieldCheck,
      color: '#038FA3',
      title: t.pillars.protect.title,
      desc: t.pillars.protect.desc,
    },
    {
      icon: GraduationCap,
      color: '#FF8B00',
      title: t.pillars.promote.title,
      desc: t.pillars.promote.desc,
    },
    {
      icon: Users,
      color: '#2F6847',
      title: t.pillars.integrate.title,
      desc: t.pillars.integrate.desc,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#EEF5FE] text-[#231F20]">
      {showWelcome && (
        <WelcomeSplash
          language={language}
          onFinish={() => setShowWelcome(false)}
        />
      )}
      <Header language={language} onChangeLanguage={handleChangeLanguage} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#013375] via-[#013375] to-[#038FA3] text-white">
        {/* Subtle Decorative Crown Arcs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full border-[36px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full border-[28px] border-white/5" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wider text-[#EEF5FE] uppercase backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-[#FEAC1D]" />
                {t.heroTag}
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                {t.heroTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EEF5FE]/90 sm:text-base">
                {t.heroDescription}
              </p>

              <blockquote className="mt-6 border-l-4 border-[#FEAC1D] pl-4">
                <p className="text-xs italic leading-relaxed text-white/95 sm:text-sm">
                  {t.founderQuote}
                </p>
                <footer className="mt-1 text-[11px] font-semibold text-[#57A0FF]">
                  — {t.founderQuoteAuthor}
                </footer>
              </blockquote>
            </div>

            {/* 2025 Synthesis Stats Grid */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                {statsItems.map((stat) => {
                  const StatIcon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs"
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FEAC1D]">
                        <StatIcon className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xl font-black text-white sm:text-2xl leading-tight">
                          {stat.value}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium leading-tight text-[#EEF5FE]/85">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2.5 text-right text-[11px] font-medium text-[#EEF5FE]/80 italic">
                {t.stats.footnote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* View Switcher & Search/Filter Toolbar */}
        <div className="mb-6 space-y-4 rounded-3xl border border-[#013375]/10 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* 3 Visualization Modes: Map, Timeline, List */}
            <div
              role="tablist"
              aria-label="Visualizações"
              className="inline-flex rounded-2xl bg-[#EEF5FE] p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'map'}
                onClick={() => setViewMode('map')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none sm:text-sm ${
                  viewMode === 'map'
                    ? 'bg-[#013375] text-white shadow-sm'
                    : 'text-[#013375] hover:bg-white/70'
                }`}
              >
                <MapIcon className="h-4 w-4" />
                <span>{t.views.map}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'timeline'}
                onClick={() => setViewMode('timeline')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none sm:text-sm ${
                  viewMode === 'timeline'
                    ? 'bg-[#013375] text-white shadow-sm'
                    : 'text-[#013375] hover:bg-white/70'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{t.views.timeline}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none sm:text-sm ${
                  viewMode === 'list'
                    ? 'bg-[#013375] text-white shadow-sm'
                    : 'text-[#013375] hover:bg-white/70'
                }`}
              >
                <ListIcon className="h-4 w-4" />
                <span>{t.views.list}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'works'}
                onClick={() => setViewMode('works')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none sm:text-sm ${
                  viewMode === 'works'
                    ? 'bg-[#013375] text-white shadow-sm'
                    : 'text-[#013375] hover:bg-white/70'
                }`}
              >
                <Building2 className="h-4 w-4" />
                <span>{t.views.works}</span>
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex items-center">
              <div className="inline-flex rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 p-1">
                {(['all', 'active', 'historical'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      statusFilter === status
                        ? 'bg-[#013375] text-white'
                        : 'text-[#013375]/80 hover:text-[#013375]'
                    }`}
                  >
                    {status === 'all'
                      ? t.filters.statusAll
                      : status === 'active'
                        ? t.filters.statusActive
                        : t.filters.statusHistorical}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Province / Region Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#013375]/10 pt-3.5">
            <button
              type="button"
              onClick={() => setSelectedProvince('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedProvince === 'all'
                  ? 'bg-[#013375] text-white shadow-xs'
                  : 'bg-[#EEF5FE] text-[#013375] hover:bg-[#013375]/10'
              }`}
            >
              {t.filters.allProvinces}
            </button>

            {PROVINCES.map((prov) => {
              const isSelected = selectedProvince === prov.id;
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() =>
                    setSelectedProvince(isSelected ? 'all' : prov.id)
                  }
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? 'border-transparent text-white shadow-xs'
                      : 'border-[#013375]/10 bg-white text-[#231F20] hover:border-[#013375]/30'
                  }`}
                  style={isSelected ? { backgroundColor: prov.color } : undefined}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: isSelected ? '#FFFFFF' : prov.color,
                    }}
                  />
                  <span>{prov.name[language]}</span>
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-[#910113] transition hover:bg-[#910113]/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.filters.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        {/* Dedicated Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#4664A9]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.filters.searchPlaceholder}
              className="w-full rounded-2xl border border-[#013375]/15 bg-white py-3 pr-4 pl-11 text-sm font-medium text-[#231F20] placeholder-[#4664A9]/70 shadow-xs transition focus:border-[#013375] focus:outline-none"
            />
          </div>
        </div>

        {/* Active Visualization */}
        {viewMode === 'map' && (
          <InteractiveMap
            language={language}
            missions={filteredMissions}
            allMissions={MISSIONS}
            maxYear={maxYear}
            onMaxYearChange={setMaxYear}
            onSelectCountry={setSelectedCountry}
          />
        )}
        {viewMode === 'timeline' && (
          <TimelineView
            language={language}
            missions={filteredMissions}
            allMissions={MISSIONS}
            onSelectCountry={setSelectedCountry}
          />
        )}
        {viewMode === 'list' && (
          <ListView
            language={language}
            missions={filteredMissions}
            onSelectCountry={setSelectedCountry}
          />
        )}
        {viewMode === 'works' && (
          <WorksView
            language={language}
            works={MISSION_WORKS}
            countries={MISSIONS}
            searchQuery={searchQuery}
          />
        )}

        {/* 4 Pillars: Welcome, Protect, Promote, Integrate */}
        <section className="mt-12 rounded-3xl border border-[#013375]/10 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="mb-6 text-center text-xl font-black text-[#013375] sm:text-2xl">
            {t.pillarsTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#013375]/10 bg-[#EEF5FE]/50 p-5"
                >
                  <div
                    className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-xs"
                    style={{ backgroundColor: pillar.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#013375]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#231F20]/80">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-[#013375] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-1.5">
            <p className="text-sm font-extrabold">{t.footer.congregation}</p>
            <p className="text-xs text-[#EEF5FE]/80">{t.footer.address}</p>
            <p className="text-xs text-[#57A0FF]">{t.footer.jubileeNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  handleChangeLanguage(lang.code);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  lang.code === language
                    ? 'bg-white text-[#013375]'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {lang.flag} {lang.shortLabel}
              </button>
            ))}

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/10"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>{t.footer.backToTop}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Country Detail Modal */}
      <CountryModal
        language={language}
        country={selectedCountry}
        missions={filteredMissions}
        onClose={() => setSelectedCountry(null)}
        onSelectCountry={setSelectedCountry}
      />
    </div>
  );
}

export default App;

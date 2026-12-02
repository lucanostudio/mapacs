import { useEffect, useState, useMemo } from 'react';
import { X, Calendar, MapPin, Compass, ChevronLeft, ChevronRight, Building2, Search } from 'lucide-react';
import type { Language, MissionCountry, WorkCategory } from '../types/mission';
import { PROVINCE_MAP } from '../data/provinces';
import { MISSION_WORKS, classifyWork } from '../data/works';
import { UI_TEXT } from '../i18n/translations';
import { FlagIcon } from './FlagIcon';
import { WorkCard } from './WorkCard';

interface CountryModalProps {
  language: Language;
  country: MissionCountry | null;
  missions: MissionCountry[];
  onClose: () => void;
  onSelectCountry: (country: MissionCountry) => void;
}

export function CountryModal({
  language,
  country,
  missions,
  onClose,
  onSelectCountry,
}: CountryModalProps) {
  const t = UI_TEXT[language];
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<WorkCategory | 'all'>('all');
  const [workSearch, setWorkSearch] = useState<string>('');

  useEffect(() => {
    setSelectedCity('all');
    setSelectedCategory('all');
    setWorkSearch('');
  }, [country?.id]);

  const countryWorks = useMemo(() => {
    if (!country) return [];
    return MISSION_WORKS.filter((w) => w.countryId === country.id);
  }, [country]);

  const cities = useMemo(() => {
    return Array.from(new Set(countryWorks.map((w) => w.city))).sort((a, b) =>
      a.localeCompare(b, language)
    );
  }, [countryWorks, language]);

  const availableCategories = useMemo(() => {
    const cats = new Set(countryWorks.map((w) => classifyWork(w)));
    return (Object.keys(t.workCategories) as WorkCategory[]).filter((c) => cats.has(c));
  }, [countryWorks, t.workCategories]);

  const filteredWorks = useMemo(() => {
    const q = workSearch.trim().toLowerCase();
    return countryWorks.filter((w) => {
      if (selectedCity !== 'all' && w.city !== selectedCity) return false;
      if (selectedCategory !== 'all' && classifyWork(w) !== selectedCategory) return false;
      if (q) {
        const periodsText =
          w.missionPeriods?.map((p) => `${p.arrival} ${p.departure ?? ''}`).join(' ') ?? '';
        const hay = `${w.name} ${w.city} ${w.diocese} ${w.address} ${w.foundationYear ?? ''} ${w.arrivalYear ?? ''} ${w.departureYear ?? ''} ${periodsText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [countryWorks, selectedCity, selectedCategory, workSearch]);

  useEffect(() => {
    if (!country) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const idx = missions.findIndex((m) => m.id === country.id);
        if (idx === -1 || missions.length <= 1) return;
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % missions.length
            : (idx - 1 + missions.length) % missions.length;
        onSelectCountry(missions[nextIdx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [country, missions, onClose, onSelectCountry]);

  if (!country) return null;

  const province = PROVINCE_MAP[country.provinceId];
  const currentIdx = missions.findIndex((m) => m.id === country.id);
  const prevCountry =
    currentIdx > -1 && missions.length > 1
      ? missions[(currentIdx - 1 + missions.length) % missions.length]
      : null;
  const nextCountry =
    currentIdx > -1 && missions.length > 1
      ? missions[(currentIdx + 1) % missions.length]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#013375]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="country-modal-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-black/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.country.close}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#013375] shadow-md backdrop-blur-xs transition hover:bg-[#013375] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Photo Header */}
        <div className="relative h-56 w-full overflow-hidden bg-gradient-to-br from-[#013375] to-[#038FA3] sm:h-64">
          <img
            src={country.photoUrl}
            alt={country.name[language]}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#013375]/95 via-[#013375]/35 to-transparent" />

          <div className="absolute right-6 bottom-5 left-6 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <FlagIcon
                flagCode={country.flagCode}
                emojiFlag={country.emojiFlag}
                alt={country.name[language]}
                className="h-9 w-13 shadow-md"
              />
              <div>
                <span
                  className={`mb-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${
                    country.status === 'active' ? 'bg-[#2F6847]' : 'bg-[#433771]'
                  }`}
                >
                  {country.status === 'active'
                    ? t.country.activeBadge
                    : t.country.historicalBadge}
                </span>
                <h2
                  id="country-modal-title"
                  className="text-2xl font-black text-white sm:text-3xl"
                >
                  {country.name[language]}
                </h2>
              </div>
            </div>

            <div className="rounded-2xl bg-white/95 px-3.5 py-2 text-right shadow-md">
              <p className="text-[10px] font-bold tracking-wider text-[#4664A9] uppercase">
                {t.country.foundationYear}
              </p>
              <p className="text-lg font-black text-[#013375] leading-tight">
                {country.foundationDisplay}
              </p>
            </div>
          </div>
        </div>

        {/* Photo Caption */}
        <div className="border-b border-[#013375]/10 bg-[#EEF5FE]/70 px-6 py-2 text-[11px] font-medium text-[#4664A9]">
          {country.photoCaption[language]}
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* Province / Region & Cities */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#013375]/10 bg-[#EEF5FE]/50 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#4664A9] uppercase">
                <Compass className="h-3.5 w-3.5" />
                <span>{t.country.provinceRegion}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: province?.color ?? '#013375' }}
                />
                <p className="text-xs font-bold text-[#013375]">
                  {country.provinceLabel[language]}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#013375]/10 bg-[#EEF5FE]/50 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#4664A9] uppercase">
                <MapPin className="h-3.5 w-3.5" />
                <span>{t.country.citiesHighlights}</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#231F20]">
                {country.cityOrHighlight[language]}
              </p>
            </div>
          </div>

          {/* Summary */}
          <p className="text-sm leading-relaxed text-[#231F20]/90">
            {country.summary[language]}
          </p>

          {/* Ministries */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#013375] uppercase">
              <Building2 className="h-4 w-4 text-[#038FA3]" />
              <span>{t.country.ministries}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {country.ministries[language].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#013375]/15 bg-[#EEF5FE] px-3 py-1.5 text-xs font-semibold text-[#013375]"
                >
                  <Calendar className="h-3 w-3 text-[#038FA3]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* City & Work Selector + Cards */}
          {countryWorks.length > 0 && (
            <div className="border-t border-[#013375]/10 pt-5">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#013375] uppercase">
                  <MapPin className="h-4 w-4 text-[#038FA3]" />
                  <span>{t.country.chooseCityOrWork}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedCategory}
                    onChange={(e) =>
                      setSelectedCategory(e.target.value as WorkCategory | 'all')
                    }
                    aria-label={t.filters.allWorks}
                    className="rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 px-2.5 py-1.5 text-xs font-semibold text-[#013375] focus:border-[#013375] focus:bg-white focus:outline-none"
                  >
                    <option value="all">{t.filters.allWorks}</option>
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.workCategories[cat]}
                      </option>
                    ))}
                  </select>

                  <div className="relative sm:w-56">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#4664A9]" />
                    <input
                      type="search"
                      value={workSearch}
                      onChange={(e) => setWorkSearch(e.target.value)}
                      placeholder={t.filters.searchWorkPlaceholder}
                      className="w-full rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 py-1.5 pr-3 pl-8 text-xs font-medium text-[#231F20] placeholder-[#4664A9]/70 focus:border-[#013375] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* City Filter Pills */}
              <div className="mb-4 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCity('all')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    selectedCity === 'all'
                      ? 'bg-[#013375] text-white'
                      : 'bg-[#EEF5FE] text-[#013375] hover:bg-[#013375]/10'
                  }`}
                >
                  {t.country.allCitiesOption} ({countryWorks.length})
                </button>
                {cities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(selectedCity === city ? 'all' : city)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      selectedCity === city
                        ? 'bg-[#038FA3] text-white'
                        : 'bg-[#EEF5FE] text-[#013375] hover:bg-[#013375]/10'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>

              {/* Work Cards Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredWorks.map((work) => (
                  <WorkCard
                    key={work.id}
                    language={language}
                    work={work}
                    country={country}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        {(prevCountry || nextCountry) && (
          <div className="flex items-center justify-between border-t border-[#013375]/10 bg-[#EEF5FE]/40 px-6 py-3.5">
            {prevCountry ? (
              <button
                type="button"
                onClick={() => onSelectCountry(prevCountry)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold text-[#013375] transition hover:bg-white hover:shadow-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                <FlagIcon
                  flagCode={prevCountry.flagCode}
                  emojiFlag={prevCountry.emojiFlag}
                  alt={prevCountry.name[language]}
                  className="h-3.5 w-5"
                />
                <span>{prevCountry.name[language]}</span>
              </button>
            ) : (
              <span />
            )}

            {nextCountry ? (
              <button
                type="button"
                onClick={() => onSelectCountry(nextCountry)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold text-[#013375] transition hover:bg-white hover:shadow-xs"
              >
                <span>{nextCountry.name[language]}</span>
                <FlagIcon
                  flagCode={nextCountry.flagCode}
                  emojiFlag={nextCountry.emojiFlag}
                  alt={nextCountry.name[language]}
                  className="h-3.5 w-5"
                />
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

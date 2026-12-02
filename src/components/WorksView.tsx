import { useState, useMemo } from 'react';
import { Building2, RotateCcw } from 'lucide-react';
import type { Language, MissionCountry, MissionWork, WorkCategory } from '../types/mission';
import { classifyWork } from '../data/works';
import { UI_TEXT } from '../i18n/translations';
import { WorkCard } from './WorkCard';

interface WorksViewProps {
  language: Language;
  works: MissionWork[];
  countries: MissionCountry[];
  searchQuery?: string;
}

export function WorksView({
  language,
  works,
  countries,
  searchQuery = '',
}: WorksViewProps) {
  const t = UI_TEXT[language];
  const [selectedCountryId, setSelectedCountryId] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<WorkCategory | 'all'>('all');

  const countryMap = useMemo(
    () => new Map(countries.map((c) => [c.id, c])),
    [countries]
  );

  const availableCountries = useMemo(() => {
    const ids = new Set(works.map((w) => w.countryId));
    return countries
      .filter((c) => ids.has(c.id))
      .sort((a, b) => a.name[language].localeCompare(b.name[language], language));
  }, [works, countries, language]);

  const availableCities = useMemo(() => {
    const filtered =
      selectedCountryId === 'all'
        ? works
        : works.filter((w) => w.countryId === selectedCountryId);
    return Array.from(new Set(filtered.map((w) => w.city))).sort((a, b) =>
      a.localeCompare(b, language)
    );
  }, [works, selectedCountryId, language]);

  const availableCategories = useMemo(() => {
    const cats = new Set(works.map((w) => classifyWork(w)));
    return (Object.keys(t.workCategories) as WorkCategory[]).filter((c) => cats.has(c));
  }, [works, t.workCategories]);

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return works.filter((w) => {
      if (selectedCountryId !== 'all' && w.countryId !== selectedCountryId) {
        return false;
      }
      if (selectedCity !== 'all' && w.city !== selectedCity) {
        return false;
      }
      if (selectedCategory !== 'all' && classifyWork(w) !== selectedCategory) {
        return false;
      }
      if (q) {
        const countryName = countryMap.get(w.countryId)?.name[language] ?? '';
        const catLabel = t.workCategories[classifyWork(w)];
        const haystack = [
          countryName,
          catLabel,
          w.name,
          w.city,
          w.diocese,
          w.address,
          w.foundationYear ?? '',
          w.arrivalYear ?? '',
          w.departureYear ?? '',
          ...(w.missionPeriods?.flatMap((p) => [p.arrival, p.departure ?? '']) ?? []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    works,
    selectedCountryId,
    selectedCity,
    selectedCategory,
    searchQuery,
    countryMap,
    language,
    t.workCategories,
  ]);

  const handleCountryChange = (countryId: string) => {
    setSelectedCountryId(countryId);
    setSelectedCity('all');
  };

  const hasFilters =
    selectedCountryId !== 'all' ||
    selectedCity !== 'all' ||
    selectedCategory !== 'all';

  return (
    <div className="space-y-6">
      {/* City & Country Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#013375]/10 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#013375]">
            <Building2 className="h-4 w-4 text-[#038FA3]" />
            <span>
              {filteredWorks.length} {t.filters.showingWorksCount}
            </span>
          </div>

          <select
            value={selectedCountryId}
            onChange={(e) => handleCountryChange(e.target.value)}
            aria-label={t.filters.allCountries}
            className="rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 px-3 py-2 text-xs font-semibold text-[#013375] focus:border-[#013375] focus:bg-white focus:outline-none"
          >
            <option value="all">{t.filters.allCountries}</option>
            {availableCountries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emojiFlag} {c.name[language]}
              </option>
            ))}
          </select>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            aria-label={t.filters.allCities}
            className="rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 px-3 py-2 text-xs font-semibold text-[#013375] focus:border-[#013375] focus:bg-white focus:outline-none"
          >
            <option value="all">{t.filters.allCities}</option>
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(e.target.value as WorkCategory | 'all')
            }
            aria-label={t.filters.allWorks}
            className="rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 px-3 py-2 text-xs font-semibold text-[#013375] focus:border-[#013375] focus:bg-white focus:outline-none"
          >
            <option value="all">{t.filters.allWorks}</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {t.workCategories[cat]}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSelectedCountryId('all');
              setSelectedCity('all');
              setSelectedCategory('all');
            }}
            className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-[#910113] transition hover:bg-[#910113]/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.filters.resetFilters}</span>
          </button>
        )}
      </div>

      {/* Works Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredWorks.map((work) => (
          <WorkCard
            key={work.id}
            language={language}
            work={work}
            country={countryMap.get(work.countryId)}
            showCountryBadge
          />
        ))}
      </div>
    </div>
  );
}

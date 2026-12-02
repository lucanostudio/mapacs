import { useState, useMemo } from 'react';
import { Search, Building2, RotateCcw } from 'lucide-react';
import type { Language, MissionCountry, MissionWork } from '../types/mission';
import { UI_TEXT } from '../i18n/translations';
import { WorkCard } from './WorkCard';

interface WorksViewProps {
  language: Language;
  works: MissionWork[];
  countries: MissionCountry[];
}

export function WorksView({ language, works, countries }: WorksViewProps) {
  const t = UI_TEXT[language];
  const [selectedCountryId, setSelectedCountryId] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [workQuery, setWorkQuery] = useState('');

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

  const filteredWorks = useMemo(() => {
    const q = workQuery.trim().toLowerCase();
    return works.filter((w) => {
      if (selectedCountryId !== 'all' && w.countryId !== selectedCountryId) {
        return false;
      }
      if (selectedCity !== 'all' && w.city !== selectedCity) {
        return false;
      }
      if (q) {
        const haystack = [w.name, w.city, w.diocese, w.address, w.foundationYear ?? '']
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [works, selectedCountryId, selectedCity, workQuery]);

  const handleCountryChange = (countryId: string) => {
    setSelectedCountryId(countryId);
    setSelectedCity('all');
  };

  const hasFilters =
    selectedCountryId !== 'all' || selectedCity !== 'all' || workQuery.trim() !== '';

  return (
    <div className="space-y-6">
      {/* City & Work Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#013375]/10 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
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
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4664A9]" />
            <input
              type="search"
              value={workQuery}
              onChange={(e) => setWorkQuery(e.target.value)}
              placeholder={t.filters.searchWorkPlaceholder}
              className="w-full rounded-xl border border-[#013375]/15 bg-[#EEF5FE]/60 py-2 pr-3 pl-9 text-xs font-medium text-[#231F20] placeholder-[#4664A9]/70 focus:border-[#013375] focus:bg-white focus:outline-none"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedCountryId('all');
                setSelectedCity('all');
                setWorkQuery('');
              }}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-[#910113] transition hover:bg-[#910113]/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.filters.resetFilters}</span>
            </button>
          )}
        </div>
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

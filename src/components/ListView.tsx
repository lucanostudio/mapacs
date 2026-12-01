import { useState, useMemo } from 'react';
import { MapPin, ArrowUpRight, ArrowDownAZ, Calendar } from 'lucide-react';
import type { Language, MissionCountry } from '../types/mission';
import { PROVINCES, PROVINCE_MAP } from '../data/provinces';
import { UI_TEXT } from '../i18n/translations';
import { FlagIcon } from './FlagIcon';

interface ListViewProps {
  language: Language;
  missions: MissionCountry[];
  onSelectCountry: (country: MissionCountry) => void;
}

export function ListView({ language, missions, onSelectCountry }: ListViewProps) {
  const t = UI_TEXT[language];
  const [sortBy, setSortBy] = useState<'province' | 'year' | 'alpha'>('province');

  const sortedMissions = useMemo(() => {
    const copy = [...missions];
    if (sortBy === 'year') {
      return copy.sort((a, b) => a.foundationYear - b.foundationYear);
    }
    if (sortBy === 'alpha') {
      return copy.sort((a, b) => a.name[language].localeCompare(b.name[language], language));
    }
    return copy;
  }, [missions, sortBy, language]);

  const groupedByProvince = useMemo(() => {
    return PROVINCES.map((prov) => ({
      province: prov,
      countries: missions
        .filter((m) => m.provinceId === prov.id || m.secondaryProvinceId === prov.id)
        .sort((a, b) => a.name[language].localeCompare(b.name[language], language)),
    })).filter((group) => group.countries.length > 0);
  }, [missions, language]);

  const renderCard = (country: MissionCountry) => {
    const province = PROVINCE_MAP[country.provinceId];
    return (
      <button
        key={country.id}
        type="button"
        onClick={() => onSelectCountry(country)}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#013375]/10 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#013375]/30 hover:shadow-lg"
      >
        <div className="relative h-36 w-full overflow-hidden bg-gradient-to-br from-[#013375] to-[#038FA3]">
          <img
            src={country.photoUrl}
            alt={country.name[language]}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <FlagIcon
              flagCode={country.flagCode}
              emojiFlag={country.emojiFlag}
              alt={country.name[language]}
              className="h-5 w-8"
            />
          </div>
          <span
            className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-xs ${
              country.status === 'active' ? 'bg-[#2F6847]/90' : 'bg-[#433771]/90'
            }`}
          >
            {country.status === 'active' ? t.country.activeBadge : t.country.historicalBadge}
          </span>
          <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2">
            <h3 className="text-base font-extrabold text-white drop-shadow-xs">
              {country.name[language]}
            </h3>
            <span className="shrink-0 rounded-lg bg-white/95 px-2 py-0.5 text-xs font-extrabold text-[#013375]">
              {country.foundationDisplay}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: province?.color ?? '#013375' }}
              />
              <p className="line-clamp-1 text-xs font-bold text-[#013375]">
                {country.provinceLabel[language]}
              </p>
            </div>
            <p className="mt-1.5 flex items-center gap-1 text-xs text-[#4664A9]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{country.cityOrHighlight[language]}</span>
            </p>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#231F20]/75">
              {country.summary[language]}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-end text-xs font-bold text-[#013375] group-hover:text-[#038FA3]">
            <span>{t.country.viewDetails}</span>
            <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#013375]/10 bg-white p-3 shadow-xs">
        <span className="px-2 text-xs font-bold text-[#013375]">
          {missions.length} {t.filters.showingCount}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSortBy('province')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              sortBy === 'province'
                ? 'bg-[#013375] text-white'
                : 'bg-[#EEF5FE] text-[#013375] hover:bg-[#013375]/10'
            }`}
          >
            {t.country.provinceRegion}
          </button>
          <button
            type="button"
            onClick={() => setSortBy('year')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              sortBy === 'year'
                ? 'bg-[#013375] text-white'
                : 'bg-[#EEF5FE] text-[#013375] hover:bg-[#013375]/10'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {t.country.foundationYear}
          </button>
          <button
            type="button"
            onClick={() => setSortBy('alpha')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              sortBy === 'alpha'
                ? 'bg-[#013375] text-white'
                : 'bg-[#EEF5FE] text-[#013375] hover:bg-[#013375]/10'
            }`}
          >
            <ArrowDownAZ className="h-3.5 w-3.5" />
            A–Z
          </button>
        </div>
      </div>

      {/* Grouped or Flat Grid */}
      {sortBy === 'province' ? (
        <div className="space-y-10">
          {groupedByProvince.map(({ province, countries }) => (
            <section key={province.id} className="space-y-4">
              <div className="flex flex-col gap-1 border-l-4 pl-4" style={{ borderColor: province.color }}>
                <div className="flex flex-wrap items-center gap-2">
                  {province.number && (
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold text-white"
                      style={{ backgroundColor: province.color }}
                    >
                      {province.number}
                    </span>
                  )}
                  <h2 className="text-base font-extrabold text-[#013375] sm:text-lg">
                    {province.name[language]}
                  </h2>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#4664A9] shadow-xs">
                    {province.area[language]}
                  </span>
                </div>
                <p className="max-w-3xl text-xs text-[#231F20]/75">
                  {province.description[language]}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {countries.map((country) => renderCard(country))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedMissions.map((country) => renderCard(country))}
        </div>
      )}
    </div>
  );
}

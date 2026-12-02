import { useEffect } from 'react';
import { X, Calendar, MapPin, Compass, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';
import type { Language, MissionCountry } from '../types/mission';
import { PROVINCE_MAP } from '../data/provinces';
import { UI_TEXT } from '../i18n/translations';
import { FlagIcon } from './FlagIcon';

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
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-black/10"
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

          {/* Directory by City & Diocese (when available) */}
          {country.directory && country.directory.length > 0 && (
            <div className="border-t border-[#013375]/10 pt-4">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#013375] uppercase">
                <MapPin className="h-4 w-4 text-[#038FA3]" />
                <span>{t.country.directoryTitle}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {country.directory.map((entry) => (
                  <div
                    key={entry.city}
                    className="rounded-2xl border border-[#013375]/10 bg-[#EEF5FE]/40 p-3.5"
                  >
                    <p className="text-xs font-extrabold text-[#013375]">{entry.city}</p>
                    <p className="text-[11px] font-medium text-[#4664A9]">{entry.diocese}</p>
                    <ul className="mt-2 space-y-1">
                      {entry.works.map((work) => (
                        <li
                          key={work}
                          className="flex items-start gap-1.5 text-[11px] leading-snug text-[#231F20]/85"
                        >
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#038FA3]" />
                          <span>{work}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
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

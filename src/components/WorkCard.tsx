import { useState } from 'react';
import { MapPin, Calendar, Phone, ExternalLink, Map as MapIcon, X } from 'lucide-react';
import type { Language, MissionCountry, MissionWork } from '../types/mission';
import { classifyWork } from '../data/works';
import { UI_TEXT } from '../i18n/translations';
import { FlagIcon } from './FlagIcon';

interface WorkCardProps {
  language: Language;
  work: MissionWork;
  country?: MissionCountry;
  showCountryBadge?: boolean;
}

export function WorkCard({
  language,
  work,
  country,
  showCountryBadge = false,
}: WorkCardProps) {
  const t = UI_TEXT[language];
  const [showInlineMap, setShowInlineMap] = useState(false);
  const category = classifyWork(work);

  const [lon, lat] = work.coordinates;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${work.name}, ${work.address}`
  )}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.015}%2C${lat - 0.01}%2C${lon + 0.015}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lon}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#013375]/15 bg-white shadow-xs transition hover:border-[#013375]/35 hover:shadow-md">
      {/* Photo or Inline Map */}
      <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-[#013375] to-[#038FA3]">
        {showInlineMap ? (
          <>
            <iframe
              title={`Mapa - ${work.name}`}
              src={osmEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
            />
            <button
              type="button"
              onClick={() => setShowInlineMap(false)}
              aria-label={t.country.close}
              className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#013375] shadow-md transition hover:bg-[#013375] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <img
              src={work.photoUrl}
              alt={`${work.name} - ${work.city}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#013375]/90 via-[#013375]/25 to-transparent" />

            {/* Top Badges */}
            <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
              {showCountryBadge && country ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#013375] shadow-xs">
                  <FlagIcon
                    flagCode={country.flagCode}
                    emojiFlag={country.emojiFlag}
                    alt={country.name[language]}
                    className="h-3.5 w-5"
                  />
                  <span>{country.name[language]}</span>
                </span>
              ) : (
                <span />
              )}

              {(work.foundationYear || work.arrivalYear) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEAC1D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#231F20] shadow-xs">
                  <Calendar className="h-3 w-3" />
                  {work.foundationYear ??
                    (work.departureYear
                      ? `${work.arrivalYear} – ${work.departureYear}`
                      : work.arrivalYear)}
                </span>
              )}
            </div>

            {/* Bottom City & Diocese */}
            <div className="absolute right-3 bottom-2.5 left-3">
              <p className="text-xs font-extrabold text-white drop-shadow-xs">
                {work.city}
              </p>
              <p className="truncate text-[10px] font-medium text-[#EEF5FE]/90">
                {work.diocese}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <span className="mb-1.5 inline-block rounded-md bg-[#EEF5FE] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#4664A9] uppercase">
            {t.workCategories[category]}
          </span>
          <h4 className="text-sm font-extrabold leading-snug text-[#013375]">
            {work.name}
          </h4>

          <div className="mt-2.5 flex items-start gap-2 text-xs text-[#231F20]/80">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#038FA3]" />
            <span className="leading-relaxed">{work.address}</span>
          </div>

          {work.contact && (
            <div className="mt-1.5 flex items-center gap-2 text-xs font-medium text-[#4664A9]">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#038FA3]" />
              <span>{work.contact}</span>
            </div>
          )}

          {(work.arrivalYear || (work.missionPeriods && work.missionPeriods.length > 0)) && (
            <div className="mt-2.5 rounded-xl bg-[#EEF5FE]/70 px-2.5 py-2 text-[11px] text-[#013375]">
              {work.missionPeriods && work.missionPeriods.length > 1 ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#4664A9]">
                    <Calendar className="h-3 w-3 shrink-0 text-[#038FA3]" />
                    <span>{t.country.periodsLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {work.missionPeriods.map((period, idx) => (
                      <span
                        key={`${period.arrival}-${period.departure ?? 'active'}-${idx}`}
                        className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-semibold text-[#013375] ring-1 ring-[#013375]/10"
                      >
                        <span>
                          {t.country.arrivalLabel}: {period.arrival}
                        </span>
                        {period.departure && (
                          <span className="text-[#4664A9]">
                            | {t.country.departureLabel}: {period.departure}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {(work.missionPeriods?.[0]?.arrival ?? work.arrivalYear) && (
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Calendar className="h-3 w-3 shrink-0 text-[#038FA3]" />
                      <span>
                        {t.country.arrivalLabel}:{' '}
                        {work.missionPeriods?.[0]?.arrival ?? work.arrivalYear}
                      </span>
                    </span>
                  )}
                  {(work.missionPeriods?.[0]?.departure ?? work.departureYear) && (
                    <span className="font-semibold text-[#4664A9]">
                      {t.country.departureLabel}:{' '}
                      {work.missionPeriods?.[0]?.departure ?? work.departureYear}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Map Actions */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#013375]/10 pt-3">
          <button
            type="button"
            onClick={() => setShowInlineMap((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF5FE] px-3 py-1.5 text-xs font-bold text-[#013375] transition hover:bg-[#013375] hover:text-white"
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>{showInlineMap ? t.country.close : t.country.openMap}</span>
          </button>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4664A9] transition hover:text-[#013375] hover:underline"
          >
            <span>Google Maps</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

import { useMemo } from 'react';
import { Calendar, ArrowUpRight, Sparkles } from 'lucide-react';
import type { Language, MissionCountry } from '../types/mission';
import { TIMELINE_MILESTONES } from '../data/missions';
import { PROVINCE_MAP } from '../data/provinces';
import { UI_TEXT } from '../i18n/translations';
import { FlagIcon } from './FlagIcon';

interface TimelineViewProps {
  language: Language;
  missions: MissionCountry[];
  allMissions: MissionCountry[];
  onSelectCountry: (country: MissionCountry) => void;
}

export function TimelineView({
  language,
  missions,
  allMissions,
  onSelectCountry,
}: TimelineViewProps) {
  const t = UI_TEXT[language];

  const groupedByDecade = useMemo(() => {
    const sorted = [...missions].sort((a, b) => a.foundationYear - b.foundationYear);
    const groups = new Map<number, MissionCountry[]>();
    for (const m of sorted) {
      const decade = Math.floor(m.foundationYear / 10) * 10;
      const list = groups.get(decade) ?? [];
      list.push(m);
      groups.set(decade, list);
    }
    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [missions]);

  const missionMap = useMemo(
    () => new Map(allMissions.map((m) => [m.id, m])),
    [allMissions]
  );

  return (
    <div className="space-y-10">
      {/* Key 140-Year Milestones */}
      <section className="rounded-3xl border border-[#013375]/10 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#013375] text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#013375] sm:text-xl">
              {t.timeline.milestonesTitle}
            </h2>
            <p className="text-xs text-[#231F20]/65">1887 — 2027</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE_MILESTONES.map((milestone) => {
            const linkedCountry = milestone.countryId
              ? missionMap.get(milestone.countryId)
              : undefined;
            return (
              <div
                key={`${milestone.year}-${milestone.title.pt}`}
                onClick={() => linkedCountry && onSelectCountry(linkedCountry)}
                className={`group flex flex-col justify-between rounded-2xl border border-[#013375]/10 bg-[#EEF5FE]/60 p-4 transition ${
                  linkedCountry
                    ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#013375]/30 hover:bg-white hover:shadow-md'
                    : ''
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full bg-[#013375] px-2.5 py-0.5 text-xs font-extrabold text-white">
                      {milestone.year}
                    </span>
                    {linkedCountry && (
                      <ArrowUpRight className="h-4 w-4 text-[#013375]/50 transition group-hover:text-[#013375]" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#013375] leading-snug">
                    {milestone.title[language]}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#231F20]/80">
                    {milestone.description[language]}
                  </p>
                </div>
                {linkedCountry && (
                  <div className="mt-3 flex items-center gap-2 border-t border-[#013375]/10 pt-2.5 text-[11px] font-semibold text-[#4664A9]">
                    <FlagIcon
                      flagCode={linkedCountry.flagCode}
                      emojiFlag={linkedCountry.emojiFlag}
                      alt={linkedCountry.name[language]}
                      className="h-3.5 w-5"
                    />
                    <span>{linkedCountry.name[language]}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Chronological Timeline by Decade */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF5FE] text-[#013375]">
            <Calendar className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-extrabold text-[#013375] sm:text-xl">
            {t.timeline.chronologyTitle}
          </h2>
        </div>

        <div className="relative space-y-8 pl-6 before:absolute before:top-2 before:bottom-2 before:left-2.5 before:w-0.5 before:bg-gradient-to-b before:from-[#013375] before:via-[#038FA3] before:to-[#910113] sm:pl-8 sm:before:left-3.5">
          {groupedByDecade.map(([decade, items]) => (
            <div key={decade} className="relative">
              {/* Decade Dot */}
              <div className="absolute -left-6 top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#013375] shadow-xs sm:-left-7.5 sm:h-6 sm:w-6">
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>

              <div className="mb-3 flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-wide text-[#013375] uppercase sm:text-base">
                  {t.timeline.decadeLabel} {decade}
                </span>
                <span className="rounded-full bg-[#013375]/10 px-2 py-0.5 text-xs font-bold text-[#013375]">
                  {items.length}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((country) => {
                  const province = PROVINCE_MAP[country.provinceId];
                  return (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => onSelectCountry(country)}
                      className="group flex items-start gap-3.5 rounded-2xl border border-[#013375]/10 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#013375]/30 hover:shadow-md"
                    >
                      <FlagIcon
                        flagCode={country.flagCode}
                        emojiFlag={country.emojiFlag}
                        alt={country.name[language]}
                        className="mt-0.5 h-7 w-10 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-bold text-[#013375] group-hover:underline">
                            {country.name[language]}
                          </h3>
                          <span className="shrink-0 rounded-lg bg-[#EEF5FE] px-2 py-0.5 text-xs font-extrabold text-[#013375]">
                            {country.foundationDisplay}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: province?.color ?? '#013375' }}
                          />
                          <p className="truncate text-xs font-medium text-[#231F20]/75">
                            {country.provinceLabel[language]}
                          </p>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-[#4664A9]">
                          {country.cityOrHighlight[language]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

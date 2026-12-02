import { useMemo, useState, useRef } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw, Calendar, Info } from 'lucide-react';
import type { Language, MissionCountry } from '../types/mission';
import { PROVINCE_MAP } from '../data/provinces';
import { UI_TEXT } from '../i18n/translations';
import { FlagIcon } from './FlagIcon';

interface InteractiveMapProps {
  language: Language;
  missions: MissionCountry[];
  allMissions: MissionCountry[];
  maxYear: number;
  onMaxYearChange: (year: number) => void;
  onSelectCountry: (country: MissionCountry) => void;
}

const WIDTH = 1000;
const HEIGHT = 500;

const LABEL_OFFSETS: Record<string, { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' }> = {
  pt: { dx: -8, dy: 2, anchor: 'end' },
  es: { dx: -6, dy: 11, anchor: 'end' },
  gb: { dx: -8, dy: -4, anchor: 'end' },
  fr: { dx: -7, dy: 5, anchor: 'end' },
  be: { dx: 0, dy: -9, anchor: 'middle' },
  lu: { dx: 8, dy: -3, anchor: 'start' },
  ch: { dx: 8, dy: 5, anchor: 'start' },
  de: { dx: 7, dy: -6, anchor: 'start' },
  it: { dx: 7, dy: 8, anchor: 'start' },
  gt: { dx: -7, dy: -3, anchor: 'end' },
  sv: { dx: -7, dy: 9, anchor: 'end' },
  pa: { dx: 0, dy: 12, anchor: 'middle' },
  ht: { dx: -6, dy: -6, anchor: 'end' },
  do: { dx: 7, dy: -4, anchor: 'start' },
  pr: { dx: 8, dy: 7, anchor: 'start' },
  tw: { dx: 8, dy: 3, anchor: 'start' },
  jp: { dx: 8, dy: 2, anchor: 'start' },
  ph: { dx: 8, dy: 4, anchor: 'start' },
};

export function InteractiveMap({
  language,
  missions,
  allMissions,
  maxYear,
  onMaxYearChange,
  onSelectCountry,
}: InteractiveMapProps) {
  const t = UI_TEXT[language];
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [hoveredCountry, setHoveredCountry] = useState<{
    mission: MissionCountry;
    x: number;
    y: number;
  } | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);

  const visibleIds = useMemo(() => new Set(missions.map((m) => m.isoNumeric)), [missions]);
  const missionByIso = useMemo(() => {
    const map = new Map<string, MissionCountry>();
    for (const m of allMissions) {
      map.set(m.isoNumeric, m);
    }
    return map;
  }, [allMissions]);

  const { countries, projection, pathGenerator } = useMemo(() => {
    const topo = worldData as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const geo = feature(topo, topo.objects.countries);
    const filteredFeatures = geo.features.filter((f) => String(f.id) !== '010'); // Exclude Antarctica
    const proj = geoNaturalEarth1().scale(182).translate([WIDTH / 2, HEIGHT / 2 + 18]);
    const pathGen = geoPath(proj);
    return { countries: filteredFeatures, projection: proj, pathGenerator: pathGen };
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.35, 5));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(z / 1.35, 1);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;
    setPan({
      x: Math.max(-350, Math.min(350, dragStart.current.panX + dx)),
      y: Math.max(-200, Math.min(200, dragStart.current.panY + dy)),
    });
  };

  const handlePointerUp = () => setIsDragging(false);

  const updateTooltipPosition = (mission: MissionCountry, e: React.MouseEvent) => {
    if (!svgContainerRef.current) return;
    const rect = svgContainerRef.current.getBoundingClientRect();
    setHoveredCountry({
      mission,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div className="space-y-4">
      {/* 140-Year Time Slider Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#013375]/10 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF5FE] text-[#013375]">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-[#013375] uppercase">
              {t.filters.yearFilterLabel}{' '}
              <span className="ml-1 inline-flex items-center rounded-md bg-[#013375] px-2 py-0.5 text-xs font-extrabold text-white">
                {maxYear}
              </span>
            </p>
            <p className="text-[11px] text-[#231F20]/65">
              1887 — 2025 ({missions.length} {t.filters.showingCount})
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-center gap-3 sm:max-w-md">
          <span className="text-xs font-bold text-[#013375]/70">1887</span>
          <input
            type="range"
            min={1887}
            max={2025}
            value={maxYear}
            onChange={(e) => onMaxYearChange(Number(e.target.value))}
            aria-label={t.filters.yearFilterLabel}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#EEF5FE] accent-[#013375]"
          />
          <span className="text-xs font-bold text-[#013375]">2025</span>
        </div>
      </div>

      {/* Map Container */}
      <div
        ref={svgContainerRef}
        className="relative overflow-hidden rounded-3xl border border-[#013375]/15 bg-gradient-to-b from-[#EEF5FE] to-[#DFECFC] shadow-md"
      >
        {/* Top Hint */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 hidden items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-medium text-[#013375] shadow-xs backdrop-blur-xs sm:inline-flex">
          <Info className="h-3.5 w-3.5 text-[#038FA3]" />
          <span>{t.mapControls.clickCountryHint}</span>
        </div>

        {/* Zoom Controls */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 rounded-2xl border border-[#013375]/10 bg-white/90 p-1.5 shadow-sm backdrop-blur-xs">
          <button
            type="button"
            onClick={handleZoomIn}
            title={t.mapControls.zoomIn}
            aria-label={t.mapControls.zoomIn}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#013375] transition hover:bg-[#013375] hover:text-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title={t.mapControls.zoomOut}
            aria-label={t.mapControls.zoomOut}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#013375] transition hover:bg-[#013375] hover:text-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title={t.mapControls.resetZoom}
            aria-label={t.mapControls.resetZoom}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#013375] transition hover:bg-[#013375] hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive SVG Map */}
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={`h-auto w-full select-none ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onMouseLeave={() => setHoveredCountry(null)}
        >
          <g
            transform={`translate(${WIDTH / 2}, ${HEIGHT / 2}) scale(${zoom}) translate(${-WIDTH / 2 + pan.x}, ${-HEIGHT / 2 + pan.y})`}
            className="transition-transform duration-150 ease-out"
          >
            {/* Base Countries */}
            {countries.map((geo, idx) => {
              const iso = String(geo.id).padStart(3, '0');
              const mission = missionByIso.get(iso);
              const isVisible = mission && visibleIds.has(iso);
              const province = mission ? PROVINCE_MAP[mission.provinceId] : null;
              const fillColor = isVisible && province ? province.color : '#CFDCEB';
              const isHovered = hoveredCountry?.mission.isoNumeric === iso;

              return (
                <path
                  key={`${iso}-${idx}`}
                  d={pathGenerator(geo) ?? ''}
                  fill={fillColor}
                  fillOpacity={isVisible ? (isHovered ? 1 : 0.88) : 0.65}
                  stroke="#FFFFFF"
                  strokeWidth={0.6 / zoom}
                  className={isVisible ? 'cursor-pointer transition-opacity duration-150' : ''}
                  onMouseMove={(e) => {
                    if (isVisible && mission) updateTooltipPosition(mission, e);
                  }}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={() => {
                    if (isVisible && mission) onSelectCountry(mission);
                  }}
                />
              );
            })}

            {/* Interactive Country Pins & Labels */}
            {missions.map((mission) => {
              const primaryPoint = projection(mission.coordinates);
              const secondaryPoint = mission.secondaryCoordinates
                ? projection(mission.secondaryCoordinates)
                : null;
              const primaryProv = PROVINCE_MAP[mission.provinceId];
              const secondaryProv = mission.secondaryProvinceId
                ? PROVINCE_MAP[mission.secondaryProvinceId]
                : primaryProv;
              const offset = LABEL_OFFSETS[mission.id] ?? {
                dx: 0,
                dy: 11,
                anchor: 'middle' as const,
              };
              const invScale = 1 / Math.sqrt(zoom);

              return (
                <g key={mission.id}>
                  {primaryPoint && (
                    <g
                      transform={`translate(${primaryPoint[0]}, ${primaryPoint[1]})`}
                      className="cursor-pointer"
                      onMouseMove={(e) => updateTooltipPosition(mission, e)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCountry(mission);
                      }}
                    >
                      <circle
                        r={7 * invScale}
                        fill={primaryProv?.color ?? '#013375'}
                        fillOpacity={0.25}
                      />
                      <circle
                        r={4.2 * invScale}
                        fill={primaryProv?.color ?? '#013375'}
                        stroke="#FFFFFF"
                        strokeWidth={1.5 * invScale}
                        strokeDasharray={mission.status === 'historical' ? '2,1.5' : undefined}
                      />
                      <text
                        x={offset.dx * invScale}
                        y={offset.dy * invScale}
                        textAnchor={offset.anchor ?? 'middle'}
                        fontSize={8.5 * invScale}
                        fontWeight={700}
                        fill={primaryProv?.color ?? '#013375'}
                        stroke="#FFFFFF"
                        strokeWidth={2.6 * invScale}
                        strokeLinejoin="round"
                        style={{ paintOrder: 'stroke' }}
                        className="select-none"
                      >
                        {mission.name[language]}
                      </text>
                    </g>
                  )}

                  {secondaryPoint && (
                    <g
                      transform={`translate(${secondaryPoint[0]}, ${secondaryPoint[1]})`}
                      className="cursor-pointer"
                      onMouseMove={(e) => updateTooltipPosition(mission, e)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCountry(mission);
                      }}
                    >
                      <circle
                        r={7 * invScale}
                        fill={secondaryProv?.color ?? '#FF8B00'}
                        fillOpacity={0.25}
                      />
                      <circle
                        r={4.2 * invScale}
                        fill={secondaryProv?.color ?? '#FF8B00'}
                        stroke="#FFFFFF"
                        strokeWidth={1.5 * invScale}
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Hover Tooltip */}
        {hoveredCountry && (
          <div
            className="pointer-events-none absolute z-20 w-64 -translate-x-1/2 -translate-y-full rounded-2xl border border-[#013375]/15 bg-white/95 p-3 shadow-xl backdrop-blur-md"
            style={{
              left: Math.max(135, Math.min(hoveredCountry.x, (svgContainerRef.current?.clientWidth ?? 600) - 135)),
              top: Math.max(95, hoveredCountry.y - 12),
            }}
          >
            <div className="flex items-center gap-2.5">
              <FlagIcon
                flagCode={hoveredCountry.mission.flagCode}
                emojiFlag={hoveredCountry.mission.emojiFlag}
                alt={hoveredCountry.mission.name[language]}
                className="h-5 w-7"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#013375]">
                  {hoveredCountry.mission.name[language]}
                </p>
                <p className="text-[11px] font-semibold text-[#4664A9]">
                  {t.country.foundationYear}: {hoveredCountry.mission.foundationDisplay}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    PROVINCE_MAP[hoveredCountry.mission.provinceId]?.color ?? '#013375',
                }}
              />
              <p className="truncate text-[11px] font-medium text-[#231F20]/80">
                {hoveredCountry.mission.provinceLabel[language]}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

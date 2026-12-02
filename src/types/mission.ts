export type Language = 'pt' | 'es' | 'en' | 'it';

export type ProvinceId =
  | 'sjb'        // Província São João Batista
  | 'scb'        // Província São Carlos Borromeu
  | 'rnsmm'      // Região Nossa Senhora Mãe dos Migrantes
  | 'rsjbs'      // Região São João Batista Scalabrini
  | 'sfc'        // Província Santa Francisca Cabrini
  | 'historical'; // Missões Históricas (encerradas)

export type LocalizedText = Record<Language, string>;

export interface MissionPeriod {
  start: number;
  end?: number;
}

export interface MissionDirectoryEntry {
  city: string;
  diocese: string;
  works: string[];
}

export type WorkCategory =
  | 'parish'
  | 'shelter'
  | 'pastoral'
  | 'stella_maris'
  | 'education'
  | 'formation'
  | 'media'
  | 'elderly'
  | 'hq';

export interface MissionWorkPeriod {
  arrival: string;
  departure?: string;
}

export interface MissionWork {
  id: string;
  countryId: string;
  city: string;
  diocese: string;
  name: string;
  address: string;
  foundationYear?: string;
  arrivalYear?: string;
  departureYear?: string;
  missionPeriods?: MissionWorkPeriod[];
  contact?: string;
  photoUrl: string;
  coordinates: [number, number]; // [lon, lat]
  category?: WorkCategory;
}

export interface MissionCountry {
  id: string;
  isoNumeric: string;
  flagCode: string;
  emojiFlag: string;
  coordinates: [number, number]; // [longitude, latitude]
  secondaryCoordinates?: [number, number];
  foundationYear: number;
  foundationDisplay: string;
  periods: MissionPeriod[];
  status: 'active' | 'historical';
  provinceId: ProvinceId;
  secondaryProvinceId?: ProvinceId;
  name: LocalizedText;
  provinceLabel: LocalizedText;
  cityOrHighlight: LocalizedText;
  summary: LocalizedText;
  ministries: Record<Language, string[]>;
  directory?: MissionDirectoryEntry[];
  photoUrl: string;
  photoCaption: LocalizedText;
}

export interface ProvinceInfo {
  id: ProvinceId;
  number?: number;
  color: string;
  gradient: string;
  lightBg: string;
  name: LocalizedText;
  area: LocalizedText;
  description: LocalizedText;
}

export interface TimelineMilestone {
  year: number;
  title: LocalizedText;
  description: LocalizedText;
  countryId?: string;
}

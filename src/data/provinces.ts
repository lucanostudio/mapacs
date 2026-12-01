import type { ProvinceInfo } from '../types/mission';

export const PROVINCES: ProvinceInfo[] = [
  {
    id: 'sjb',
    number: 1,
    color: '#FF8B00',
    gradient: 'from-[#FF8B00] to-[#FEAC1D]',
    lightBg: '#FFF4E5',
    name: {
      pt: 'Província São João Batista',
      es: 'Provincia San Juan Bautista',
      en: 'St. John the Baptist Province',
      it: 'Provincia San Giovanni Battista',
    },
    area: {
      pt: 'América do Norte e Central',
      es: 'América del Norte y Central',
      en: 'North & Central America',
      it: 'America del Nord e Centrale',
    },
    description: {
      pt: 'Abrange a Costa Oeste dos Estados Unidos e do Canadá, México, Guatemala e El Salvador, acompanhando corredores migratórios da América Central e do Norte.',
      es: 'Abarca la Costa Oeste de Estados Unidos y Canadá, México, Guatemala y El Salvador, acompañando corredores migratorios de Centro y Norteamérica.',
      en: 'Covers the West Coast of the United States and Canada, Mexico, Guatemala, and El Salvador, accompanying migration corridors across North and Central America.',
      it: 'Comprende la Costa Ovest degli Stati Uniti e del Canada, Messico, Guatemala ed El Salvador, accompagnando i corridoi migratori del Centro e Nord America.',
    },
  },
  {
    id: 'scb',
    number: 2,
    color: '#038FA3',
    gradient: 'from-[#013375] to-[#038FA3]',
    lightBg: '#E6F6F8',
    name: {
      pt: 'Província São Carlos Borromeu',
      es: 'Provincia San Carlos Borromeo',
      en: 'St. Charles Borromeo Province',
      it: 'Provincia San Carlo Borromeo',
    },
    area: {
      pt: 'América do Norte, Central e Sul',
      es: 'América del Norte, Central y Sur',
      en: 'North, Central & South America',
      it: 'America del Nord, Centrale e del Sud',
    },
    description: {
      pt: 'Presente na Costa Leste dos EUA e Canadá, Caribe (Haiti e República Dominicana), Panamá, Colômbia, Equador e Venezuela.',
      es: 'Presente en la Costa Este de EE. UU. y Canadá, Caribe (Haití y República Dominicana), Panamá, Colombia, Ecuador y Venezuela.',
      en: 'Present on the East Coast of the USA and Canada, the Caribbean (Haiti and Dominican Republic), Panama, Colombia, Ecuador, and Venezuela.',
      it: 'Presente nella Costa Est degli USA e del Canada, nei Caraibi (Haiti e Repubblica Dominicana), Panama, Colombia, Ecuador e Venezuela.',
    },
  },
  {
    id: 'rnsmm',
    number: 3,
    color: '#013375',
    gradient: 'from-[#013375] to-[#4664A9]',
    lightBg: '#EEF5FE',
    name: {
      pt: 'Região Nossa Senhora Mãe dos Migrantes',
      es: 'Región Nuestra Señora Madre de los Migrantes',
      en: 'Our Lady Mother of Migrants Region',
      it: 'Regione Nostra Signora Madre dei Migranti',
    },
    area: {
      pt: 'América do Sul',
      es: 'América del Sur',
      en: 'South America',
      it: 'America del Sud',
    },
    description: {
      pt: 'Reúne sete países sul-americanos: Argentina, Bolívia, Brasil, Chile, Paraguai, Peru e Uruguai, onde nasceu a primeira Casa do Migrante em 1974.',
      es: 'Reúne siete países sudamericanos: Argentina, Bolivia, Brasil, Chile, Paraguay, Perú y Uruguay, donde nació la primera Casa del Migrante en 1974.',
      en: 'Brings together seven South American countries: Argentina, Bolivia, Brazil, Chile, Paraguay, Peru, and Uruguay, home to the first Migrant House in 1974.',
      it: 'Riunisce sette paesi sudamericani: Argentina, Bolivia, Brasile, Cile, Paraguay, Perù e Uruguay, dove nacque la prima Casa del Migrante nel 1974.',
    },
  },
  {
    id: 'rsjbs',
    number: 4,
    color: '#2F6847',
    gradient: 'from-[#2F6847] to-[#7AA144]',
    lightBg: '#EBF4EE',
    name: {
      pt: 'Região São João Batista Scalabrini',
      es: 'Región San Juan Bautista Scalabrini',
      en: 'St. John Baptist Scalabrini Region',
      it: 'Regione San Giovanni Battista Scalabrini',
    },
    area: {
      pt: 'Europa, África e Oriente Médio',
      es: 'Europa, África y Oriente Medio',
      en: 'Europe, Africa & Middle East',
      it: 'Europa, Africa e Medio Oriente',
    },
    description: {
      pt: 'Berço da Congregação na Itália (1887), hoje atua na Europa, África (África do Sul e Uganda) e Emirados Árabes Unidos.',
      es: 'Cuna de la Congregación en Italia (1887), hoy actúa en Europa, África (Sudáfrica y Uganda) y Emiratos Árabes Unidos.',
      en: 'Birthplace of the Congregation in Italy (1887), today serving across Europe, Africa (South Africa and Uganda), and the United Arab Emirates.',
      it: 'Culla della Congregazione in Italia (1887), oggi opera in Europa, Africa (Sudafrica e Uganda) ed Emirati Arabi Uniti.',
    },
  },
  {
    id: 'sfc',
    number: 5,
    color: '#910113',
    gradient: 'from-[#910113] to-[#681726]',
    lightBg: '#FCEBEE',
    name: {
      pt: 'Província Santa Francisca Cabrini',
      es: 'Provincia Santa Francisca Cabrini',
      en: 'St. Frances Cabrini Province',
      it: 'Provincia Santa Francesca Cabrini',
    },
    area: {
      pt: 'Ásia e Oceania',
      es: 'Asia y Oceanía',
      en: 'Asia & Oceania',
      it: 'Asia e Oceania',
    },
    description: {
      pt: 'Atua na Austrália, Filipinas, Índia, Indonésia, Japão, Taiwan e Vietnã, com forte presença junto a marítimos, migrantes e centros de formação.',
      es: 'Actúa en Australia, Filipinas, India, Indonesia, Japón, Taiwán y Vietnam, con fuerte presencia junto a marinos, migrantes y centros de formación.',
      en: 'Serves in Australia, the Philippines, India, Indonesia, Japan, Taiwan, and Vietnam, with a strong presence among seafarers, migrants, and formation houses.',
      it: 'Opera in Australia, Filippine, India, Indonesia, Giappone, Taiwan e Vietnam, con una forte presenza tra marittimi, migranti e case di formazione.',
    },
  },
  {
    id: 'historical',
    color: '#433771',
    gradient: 'from-[#433771] to-[#D504BB]',
    lightBg: '#F1EFF8',
    name: {
      pt: 'Missões Históricas',
      es: 'Misiones Históricas',
      en: 'Historical Missions',
      it: 'Missioni Storiche',
    },
    area: {
      pt: 'Memória dos 140 anos',
      es: 'Memoria de los 140 años',
      en: '140-Year Heritage',
      it: 'Memoria dei 140 anni',
    },
    description: {
      pt: 'Países onde os Missionários Scalabrinianos exerceram seu ministério em períodos específicos ao longo destes 140 anos de história.',
      es: 'Países donde los Misioneros Scalabrinianos ejercieron su ministerio en períodos específicos a lo largo de estos 140 años de historia.',
      en: 'Countries where Scalabrinian Missionaries served during specific chapters across these 140 years of history.',
      it: 'Paesi in cui i Missionari Scalabriniani hanno svolto il loro ministero in periodi specifici lungo questi 140 anni di storia.',
    },
  },
];

export const PROVINCE_MAP: Record<string, ProvinceInfo> = Object.fromEntries(
  PROVINCES.map((p) => [p.id, p])
);

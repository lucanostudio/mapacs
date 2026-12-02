import type { Language } from '../types/mission';

export interface LanguageOption {
  code: Language;
  label: string;
  shortLabel: string;
  regionLabel: string;
  flag: string;
  logoPath: string;
  htmlLang: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'pt',
    label: 'Português (Brasil)',
    shortLabel: 'PT',
    regionLabel: 'Brasil',
    flag: '🇧🇷',
    logoPath: '/images/logos/logo-pt.png',
    htmlLang: 'pt-BR',
  },
  {
    code: 'es',
    label: 'Español (América Latina)',
    shortLabel: 'ES',
    regionLabel: 'América Latina',
    flag: '🌎',
    logoPath: '/images/logos/logo-es.png',
    htmlLang: 'es-419',
  },
  {
    code: 'en',
    label: 'English (USA)',
    shortLabel: 'EN',
    regionLabel: 'USA',
    flag: '🇺🇸',
    logoPath: '/images/logos/logo-en.png',
    htmlLang: 'en-US',
  },
  {
    code: 'it',
    label: 'Italiano',
    shortLabel: 'IT',
    regionLabel: 'Italia',
    flag: '🇮🇹',
    logoPath: '/images/logos/logo-it.png',
    htmlLang: 'it-IT',
  },
];

export const UI_TEXT: Record<
  Language,
  {
    siteTitle: string;
    siteSubtitle: string;
    heroTag: string;
    heroTitle: string;
    heroDescription: string;
    founderQuote: string;
    founderQuoteAuthor: string;
    languageLabel: string;
    views: {
      map: string;
      timeline: string;
      list: string;
      works: string;
    };
    filters: {
      allProvinces: string;
      searchPlaceholder: string;
      statusAll: string;
      statusActive: string;
      statusHistorical: string;
      yearFilterLabel: string;
      resetFilters: string;
      showingCount: string;
      allCountries: string;
      allCities: string;
      allWorks: string;
      searchWorkPlaceholder: string;
      showingWorksCount: string;
    };
    workCategories: Record<
      | 'parish'
      | 'shelter'
      | 'pastoral'
      | 'stella_maris'
      | 'education'
      | 'formation'
      | 'media'
      | 'elderly'
      | 'hq',
      string
    >;
    stats: {
      migrantsWelcomed: string;
      seafarersAssisted: string;
      parishesMissions: string;
      migrantHouses: string;
      stellaMaris: string;
      activeCountries: string;
      footnote: string;
    };
    pillarsTitle: string;
    pillars: {
      welcome: { title: string; desc: string };
      protect: { title: string; desc: string };
      promote: { title: string; desc: string };
      integrate: { title: string; desc: string };
    };
    mapControls: {
      zoomIn: string;
      zoomOut: string;
      resetZoom: string;
      legendTitle: string;
      clickCountryHint: string;
      activePin: string;
      historicalPin: string;
    };
    timeline: {
      milestonesTitle: string;
      chronologyTitle: string;
      decadeLabel: string;
    };
    country: {
      foundationYear: string;
      arrivalLabel: string;
      departureLabel: string;
      activeMissionLabel: string;
      periodsLabel: string;
      provinceRegion: string;
      citiesHighlights: string;
      ministries: string;
      directoryTitle: string;
      chooseCityOrWork: string;
      allCitiesOption: string;
      addressLabel: string;
      openMap: string;
      activeBadge: string;
      historicalBadge: string;
      viewDetails: string;
      close: string;
      previous: string;
      next: string;
    };
    footer: {
      congregation: string;
      address: string;
      jubileeNote: string;
      backToTop: string;
    };
    welcomeScreen: {
      greeting: string;
      subtitle: string;
      loading: string;
    };
  }
> = {
  pt: {
    siteTitle: 'Mapa da Presença Scalabriniana no Mundo',
    siteSubtitle: '140 Anos · 1887–2027 · Missionários de São Carlos',
    heroTag: '140 Anos de Missão com os Migrantes (1887–2027)',
    heroTitle: 'Migrantes com os migrantes ao redor do mundo',
    heroDescription:
      'Explore os 140 anos da presença dos Missionários de São Carlos – Scalabrinianos pelos cinco continentes: paróquias, Casas do Migrante, centros Stella Maris, escolas e centros de estudo.',
    founderQuote:
      '“Scalabrini olhava para além, olhava em frente, para um mundo e uma Igreja sem barreiras, sem estrangeiros.”',
    founderQuoteAuthor: 'Papa Francisco · Canonização de São João Batista Scalabrini (2022)',
    languageLabel: 'Idioma',
    views: {
      map: 'Mapa Interativo',
      timeline: 'Linha do Tempo',
      list: 'Lista de Países',
      works: 'Cidades e Obras',
    },
    filters: {
      allProvinces: 'Todas as Províncias / Regiões',
      searchPlaceholder: 'Buscar país, cidade ou província...',
      statusAll: 'Todos',
      statusActive: 'Missões Ativas',
      statusHistorical: 'Históricas',
      yearFilterLabel: 'Presença até o ano:',
      resetFilters: 'Limpar filtros',
      showingCount: 'países exibidos',
      allCountries: 'Todos os países',
      allCities: 'Todas as cidades',
      allWorks: 'Todas as Obras Scalabrinianas',
      searchWorkPlaceholder: 'Buscar obra, paróquia ou endereço...',
      showingWorksCount: 'obras exibidas',
    },
    workCategories: {
      parish: 'Paróquias, Santuários e Capelas',
      shelter: 'Casas do Migrante e Acolhida',
      pastoral: 'Centros de Atendimento e Pastoral',
      stella_maris: 'Stella Maris (Apostolado do Mar)',
      education: 'Educação, Escolas e Pesquisa',
      formation: 'Seminários, Formação e Espiritualidade',
      media: 'Comunicação e Rádios',
      elderly: 'Casas para Religiosos Idosos',
      hq: 'Sede Regional',
    },
    stats: {
      migrantsWelcomed: 'Migrantes acolhidos',
      seafarersAssisted: 'Marítimos assistidos',
      parishesMissions: 'Paróquias e missões',
      migrantHouses: 'Casas para migrantes',
      stellaMaris: 'Centros Stella Maris',
      activeCountries: 'Países com presença ativa',
      footnote: '*dados de 2025.',
    },
    pillarsTitle: 'Uma missão que se faz caminho',
    pillars: {
      welcome: {
        title: 'Acolher',
        desc: 'Estar ao lado das pessoas em movimento, oferecendo abrigo, escuta e esperança.',
      },
      protect: {
        title: 'Proteger',
        desc: 'Defender a dignidade humana com assistência jurídica, médica e psicológica.',
      },
      promote: {
        title: 'Promover',
        desc: 'Investir na educação, formação profissional e pesquisa sobre mobilidade humana.',
      },
      integrate: {
        title: 'Integrar',
        desc: 'Construir comunidades interculturais onde a diversidade é riqueza.',
      },
    },
    mapControls: {
      zoomIn: 'Aproximar',
      zoomOut: 'Afastar',
      resetZoom: 'Centralizar mapa',
      legendTitle: 'Províncias e Regiões',
      clickCountryHint: 'Clique em um país ou marcador para ver detalhes da missão',
      activePin: 'Missão ativa',
      historicalPin: 'Missão histórica',
    },
    timeline: {
      milestonesTitle: 'Marcos dos 140 Anos (1887–2025)',
      chronologyTitle: 'Fundações por País e Década',
      decadeLabel: 'Década de',
    },
    country: {
      foundationYear: 'Ano de fundação',
      arrivalLabel: 'Chegada / início',
      departureLabel: 'Saída',
      activeMissionLabel: 'Em atividade',
      periodsLabel: 'Períodos de presença',
      provinceRegion: 'Região / Província',
      citiesHighlights: 'Principais localidades',
      ministries: 'Frentes de missão',
      directoryTitle: 'Obras e Presença por Cidade',
      chooseCityOrWork: 'Escolher cidade ou obra scalabriniana',
      allCitiesOption: 'Todas as cidades',
      addressLabel: 'Endereço',
      openMap: 'Ver no mapa',
      activeBadge: 'Presença Ativa',
      historicalBadge: 'Missão Histórica',
      viewDetails: 'Ver missão',
      close: 'Fechar',
      previous: 'Anterior',
      next: 'Próximo',
    },
    footer: {
      congregation: 'Congregação dos Missionários de São Carlos Borromeu – Scalabrinianos',
      address: 'Direção Geral · Via Ulisse Seni, n.º 2, Roma (Itália)',
      jubileeNote: 'Celebrando 140 anos de missão junto aos migrantes e refugiados (1887–2027).',
      backToTop: 'Voltar ao topo',
    },
    welcomeScreen: {
      greeting: 'Bem-vindos ao Mapa da Presença Scalabriniana no Mundo',
      subtitle: '140 anos caminhando com os migrantes pelos cinco continentes',
      loading: 'Carregando missões...',
    },
  },
  es: {
    siteTitle: 'Mapa de la Presencia Scalabriniana en el Mundo',
    siteSubtitle: '140 Años · 1887–2027 · Misioneros de San Carlos',
    heroTag: '140 Años de Misión con los Migrantes (1887–2027)',
    heroTitle: 'Migrantes con los migrantes alrededor del mundo',
    heroDescription:
      'Explora los 140 años de presencia de los Misioneros de San Carlos – Scalabrinianos en los cinco continentes: parroquias, Casas del Migrante, centros Stella Maris, escuelas y centros de estudio.',
    founderQuote:
      '“Scalabrini miraba más allá, miraba hacia adelante, hacia un mundo y una Iglesia sin barreras, sin extranjeros.”',
    founderQuoteAuthor: 'Papa Francisco · Canonización de San Juan Bautista Scalabrini (2022)',
    languageLabel: 'Idioma',
    views: {
      map: 'Mapa Interactivo',
      timeline: 'Línea de Tiempo',
      list: 'Lista de Países',
      works: 'Ciudades y Obras',
    },
    filters: {
      allProvinces: 'Todas las Provincias / Regiones',
      searchPlaceholder: 'Buscar país, ciudad o provincia...',
      statusAll: 'Todos',
      statusActive: 'Misiones Activas',
      statusHistorical: 'Históricas',
      yearFilterLabel: 'Presencia hasta el año:',
      resetFilters: 'Limpiar filtros',
      showingCount: 'países mostrados',
      allCountries: 'Todos los países',
      allCities: 'Todas las ciudades',
      allWorks: 'Todas las Obras Scalabrinianas',
      searchWorkPlaceholder: 'Buscar obra, parroquia o dirección...',
      showingWorksCount: 'obras mostradas',
    },
    workCategories: {
      parish: 'Parroquias, Santuarios y Capillas',
      shelter: 'Casas del Migrante y Acogida',
      pastoral: 'Centros de Atención y Pastoral',
      stella_maris: 'Stella Maris (Apostolado del Mar)',
      education: 'Educación, Escuelas e Investigación',
      formation: 'Seminarios, Formación y Espiritualidad',
      media: 'Comunicación y Radios',
      elderly: 'Casas para Religiosos Mayores',
      hq: 'Sede Regional',
    },
    stats: {
      migrantsWelcomed: 'Migrantes acogidos',
      seafarersAssisted: 'Marinos asistidos',
      parishesMissions: 'Parroquias y misiones',
      migrantHouses: 'Casas del Migrante',
      stellaMaris: 'Centros Stella Maris',
      activeCountries: 'Países con presencia activa',
      footnote: '*datos de 2025.',
    },
    pillarsTitle: 'Una misión que se hace camino',
    pillars: {
      welcome: {
        title: 'Acoger',
        desc: 'Estar junto a las personas en movilidad, ofreciendo refugio, escucha y esperanza.',
      },
      protect: {
        title: 'Proteger',
        desc: 'Defender la dignidad humana con asistencia jurídica, médica y psicológica.',
      },
      promote: {
        title: 'Promover',
        desc: 'Invertir en educación, formación profesional e investigación sobre movilidad humana.',
      },
      integrate: {
        title: 'Integrar',
        desc: 'Construir comunidades interculturales donde la diversidad es riqueza.',
      },
    },
    mapControls: {
      zoomIn: 'Acercar',
      zoomOut: 'Alejar',
      resetZoom: 'Restablecer mapa',
      legendTitle: 'Provincias y Regiones',
      clickCountryHint: 'Haz clic en un país o marcador para ver los detalles de la misión',
      activePin: 'Misión activa',
      historicalPin: 'Misión histórica',
    },
    timeline: {
      milestonesTitle: 'Hitos de los 140 Años (1887–2025)',
      chronologyTitle: 'Fundaciones por País y Década',
      decadeLabel: 'Década de',
    },
    country: {
      foundationYear: 'Año de fundación',
      arrivalLabel: 'Llegada / inicio',
      departureLabel: 'Salida',
      activeMissionLabel: 'En actividad',
      periodsLabel: 'Períodos de presencia',
      provinceRegion: 'Región / Provincia',
      citiesHighlights: 'Principales localidades',
      ministries: 'Frentes de misión',
      directoryTitle: 'Obras y Presencia por Ciudad',
      chooseCityOrWork: 'Elegir ciudad u obra scalabriniana',
      allCitiesOption: 'Todas las ciudades',
      addressLabel: 'Dirección',
      openMap: 'Ver en el mapa',
      activeBadge: 'Presencia Activa',
      historicalBadge: 'Misión Histórica',
      viewDetails: 'Ver misión',
      close: 'Cerrar',
      previous: 'Anterior',
      next: 'Siguiente',
    },
    footer: {
      congregation: 'Congregación de los Misioneros de San Carlos Borromeo – Scalabrinianos',
      address: 'Dirección General · Via Ulisse Seni, n.º 2, Roma (Italia)',
      jubileeNote: 'Celebrando 140 años de misión junto a los migrantes y refugiados (1887–2027).',
      backToTop: 'Volver arriba',
    },
    welcomeScreen: {
      greeting: 'Bienvenidos al Mapa de la Presencia Scalabriniana en el Mundo',
      subtitle: '140 años caminando con los migrantes por los cinco continentes',
      loading: 'Cargando misiones...',
    },
  },
  en: {
    siteTitle: 'World Map of Scalabrinian Presence',
    siteSubtitle: '140 Years · 1887–2027 · Missionaries of St. Charles',
    heroTag: '140 Years of Mission with Migrants (1887–2027)',
    heroTitle: 'Migrants with migrants around the world',
    heroDescription:
      'Explore 140 years of the Missionaries of St. Charles – Scalabrinians across five continents: parishes, Migrant Houses, Stella Maris centers, schools, and migration study institutes.',
    founderQuote:
      '“Scalabrini looked beyond, he looked ahead, toward a world and a Church without barriers, without foreigners.”',
    founderQuoteAuthor: 'Pope Francis · Canonization of St. John Baptist Scalabrini (2022)',
    languageLabel: 'Language',
    views: {
      map: 'Interactive Map',
      timeline: 'Timeline',
      list: 'Country List',
      works: 'Cities & Works',
    },
    filters: {
      allProvinces: 'All Provinces / Regions',
      searchPlaceholder: 'Search country, city, or province...',
      statusAll: 'All',
      statusActive: 'Active Missions',
      statusHistorical: 'Historical',
      yearFilterLabel: 'Presence up to year:',
      resetFilters: 'Reset filters',
      showingCount: 'countries shown',
      allCountries: 'All countries',
      allCities: 'All cities',
      allWorks: 'All Scalabrinian Works',
      searchWorkPlaceholder: 'Search work, parish, or address...',
      showingWorksCount: 'works shown',
    },
    workCategories: {
      parish: 'Parishes, Shrines & Chapels',
      shelter: 'Migrant Houses & Shelters',
      pastoral: 'Care & Pastoral Centers',
      stella_maris: 'Stella Maris (Apostleship of the Sea)',
      education: 'Education, Schools & Research',
      formation: 'Seminaries, Formation & Spirituality',
      media: 'Media & Radio Stations',
      elderly: 'Senior Religious Care Homes',
      hq: 'Regional Headquarters',
    },
    stats: {
      migrantsWelcomed: 'Migrants welcomed',
      seafarersAssisted: 'Seafarers assisted',
      parishesMissions: 'Parishes & missions',
      migrantHouses: 'Migrant Houses',
      stellaMaris: 'Stella Maris Centers',
      activeCountries: 'Countries with active presence',
      footnote: '*2025 data.',
    },
    pillarsTitle: 'A mission on the move',
    pillars: {
      welcome: {
        title: 'Welcome',
        desc: 'Standing beside people on the move with shelter, listening, and hope.',
      },
      protect: {
        title: 'Protect',
        desc: 'Defending human dignity through legal, medical, and psychological care.',
      },
      promote: {
        title: 'Promote',
        desc: 'Investing in education, vocational training, and migration research.',
      },
      integrate: {
        title: 'Integrate',
        desc: 'Building intercultural communities where diversity becomes a gift.',
      },
    },
    mapControls: {
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetZoom: 'Reset map',
      legendTitle: 'Provinces & Regions',
      clickCountryHint: 'Click any country or marker to explore the mission',
      activePin: 'Active mission',
      historicalPin: 'Historical mission',
    },
    timeline: {
      milestonesTitle: '140-Year Milestones (1887–2025)',
      chronologyTitle: 'Foundations by Country & Decade',
      decadeLabel: 'Decade of',
    },
    country: {
      foundationYear: 'Foundation year',
      arrivalLabel: 'Arrival / start',
      departureLabel: 'Departure',
      activeMissionLabel: 'Active',
      periodsLabel: 'Periods of presence',
      provinceRegion: 'Region / Province',
      citiesHighlights: 'Key locations',
      ministries: 'Mission ministries',
      directoryTitle: 'Missions & Works by City',
      chooseCityOrWork: 'Choose city or Scalabrinian work',
      allCitiesOption: 'All cities',
      addressLabel: 'Address',
      openMap: 'View on map',
      activeBadge: 'Active Presence',
      historicalBadge: 'Historical Mission',
      viewDetails: 'View mission',
      close: 'Close',
      previous: 'Previous',
      next: 'Next',
    },
    footer: {
      congregation: 'Congregation of the Missionaries of St. Charles Borromeo – Scalabrinians',
      address: 'General Administration · Via Ulisse Seni, 2, Rome (Italy)',
      jubileeNote: 'Celebrating 140 years of mission alongside migrants and refugees (1887–2027).',
      backToTop: 'Back to top',
    },
    welcomeScreen: {
      greeting: 'Welcome to the World Map of Scalabrinian Presence',
      subtitle: '140 years walking alongside migrants across five continents',
      loading: 'Loading missions...',
    },
  },
  it: {
    siteTitle: 'Mappa della Presenza Scalabriniana nel Mondo',
    siteSubtitle: '140 Anni · 1887–2027 · Missionari di San Carlo',
    heroTag: '140 Anni di Missione con i Migranti (1887–2027)',
    heroTitle: 'Migranti con i migranti nel mondo',
    heroDescription:
      'Esplora i 140 anni della presenza dei Missionari di San Carlo – Scalabriniani nei cinque continenti: parrocchie, Case del Migrante, centri Stella Maris, scuole e centri studi.',
    founderQuote:
      '“Scalabrini guardava oltre, guardava avanti, verso un mondo e una Chiesa senza barriere, senza stranieri.”',
    founderQuoteAuthor: 'Papa Francesco · Canonizzazione di San Giovanni Battista Scalabrini (2022)',
    languageLabel: 'Lingua',
    views: {
      map: 'Mappa Interattiva',
      timeline: 'Linea del Tempo',
      list: 'Elenco Paesi',
      works: 'Città e Opere',
    },
    filters: {
      allProvinces: 'Tutte le Province / Regioni',
      searchPlaceholder: 'Cerca paese, città o provincia...',
      statusAll: 'Tutti',
      statusActive: 'Missioni Attive',
      statusHistorical: 'Storiche',
      yearFilterLabel: 'Presenza fino all’anno:',
      resetFilters: 'Azzera filtri',
      showingCount: 'paesi visualizzati',
      allCountries: 'Tutti i paesi',
      allCities: 'Tutte le città',
      allWorks: 'Tutte le Opere Scalabriniane',
      searchWorkPlaceholder: 'Cerca opera, parrocchia o indirizzo...',
      showingWorksCount: 'opere visualizzate',
    },
    workCategories: {
      parish: 'Parrocchie, Santuari e Cappelle',
      shelter: 'Case del Migrante e Accoglienza',
      pastoral: 'Centri di Assistenza e Pastorale',
      stella_maris: 'Stella Maris (Apostolato del Mare)',
      education: 'Educazione, Scuole e Ricerca',
      formation: 'Seminari, Formazione e Spiritualità',
      media: 'Comunicazione e Radio',
      elderly: 'Case per Religiosi Anziani',
      hq: 'Sede Regionale',
    },
    stats: {
      migrantsWelcomed: 'Migranti accolti',
      seafarersAssisted: 'Marittimi assistiti',
      parishesMissions: 'Parrocchie e missioni',
      migrantHouses: 'Case del Migrante',
      stellaMaris: 'Centri Stella Maris',
      activeCountries: 'Paesi con presenza attiva',
      footnote: '*dati del 2025.',
    },
    pillarsTitle: 'Una missione che si fa cammino',
    pillars: {
      welcome: {
        title: 'Accogliere',
        desc: 'Stare accanto alle persone in cammino offrendo rifugio, ascolto e speranza.',
      },
      protect: {
        title: 'Proteggere',
        desc: 'Difendere la dignità umana con assistenza legale, medica e psicologica.',
      },
      promote: {
        title: 'Promuovere',
        desc: 'Investire nell’educazione, formazione professionale e ricerca sulle migrazioni.',
      },
      integrate: {
        title: 'Integrare',
        desc: 'Costruire comunità interculturali dove la diversità diventa ricchezza.',
      },
    },
    mapControls: {
      zoomIn: 'Ingrandisci',
      zoomOut: 'Riduci',
      resetZoom: 'Ripristina mappa',
      legendTitle: 'Province e Regioni',
      clickCountryHint: 'Clicca su un paese o marcatore per scoprire la missione',
      activePin: 'Missione attiva',
      historicalPin: 'Missione storica',
    },
    timeline: {
      milestonesTitle: 'Tappe dei 140 Anni (1887–2025)',
      chronologyTitle: 'Fondazioni per Paese e Decennio',
      decadeLabel: 'Decennio',
    },
    country: {
      foundationYear: 'Anno di fondazione',
      arrivalLabel: 'Arrivo / inizio',
      departureLabel: 'Partenza',
      activeMissionLabel: 'In attività',
      periodsLabel: 'Periodi di presenza',
      provinceRegion: 'Regione / Provincia',
      citiesHighlights: 'Località principali',
      ministries: 'Ambiti di missione',
      directoryTitle: 'Opere e Presenza per Città',
      chooseCityOrWork: 'Scegli città o opera scalabriniana',
      allCitiesOption: 'Tutte le città',
      addressLabel: 'Indirizzo',
      openMap: 'Vedi sulla mappa',
      activeBadge: 'Presenza Attiva',
      historicalBadge: 'Missione Storica',
      viewDetails: 'Vedi missione',
      close: 'Chiudi',
      previous: 'Precedente',
      next: 'Successivo',
    },
    footer: {
      congregation: 'Congregazione dei Missionari di San Carlo Borromeo – Scalabriniani',
      address: 'Direzione Generale · Via Ulisse Seni, n. 2, Roma (Italia)',
      jubileeNote: 'Celebrando 140 anni di missione accanto ai migranti e rifugiati (1887–2027).',
      backToTop: 'Torna su',
    },
    welcomeScreen: {
      greeting: 'Benvenuti nella Mappa della Presenza Scalabriniana nel Mondo',
      subtitle: '140 anni in cammino con i migranti nei cinque continenti',
      loading: 'Caricamento missioni...',
    },
  },
};

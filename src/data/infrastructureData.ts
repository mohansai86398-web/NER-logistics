export interface MultiModalHub {
  id: string;
  name: string;
  code: string;
  type: 'airport' | 'railway_junction' | 'waterway_port' | 'logistics_hub';
  city: string;
  state: string;
  lat: number;
  lng: number;
  capacityTonnes: number;
  operationalStatus: 'fully_operational' | 'limited_capacity' | 'emergency_only' | 'suspended';
  contactOfficer: string;
  contactPhone: string;
  helipadAvailable: boolean;
  coldStorageAvailable: boolean;
}

export interface TransitLine {
  id: string;
  name: string;
  type: 'railway' | 'waterway';
  operator: string;
  status: 'active' | 'restricted' | 'disrupted';
  coordinates: [number, number][];
  description: string;
}

export interface RegionalWeatherCity {
  city: string;
  state: string;
  temperatureC: number;
  condition: string;
  humidityPct: number;
  windSpeedKmh: number;
  visibilityKm: number;
  rainfall24hMm: number;
  airQualityIndex: number;
  icon: 'cloud-rain' | 'cloud-lightning' | 'cloud-fog' | 'cloud-sun' | 'cloud';
  forecastDays: {
    day: string;
    date: string;
    tempHigh: number;
    tempLow: number;
    condition: string;
    precipitationChance: number;
  }[];
}

export interface RouteComparisonOption {
  id: string;
  name: string;
  via: string;
  distanceKm: number;
  durationFormatted: string;
  durationMins: number;
  riskScore: number;
  statusCategory: 'Good' | 'Moderate' | 'High Risk' | 'Impassable';
  recommendationBadge: 'Best Route' | 'Alternative' | 'Avoid';
  reliabilityPct: number;
  floodRisk: number;
  landslideRisk: number;
  roadCondition: number;
  medicalFacilitiesCount: number;
  reliefCampsEnRoute: number;
  whyPoints: string[];
}

export interface RoutePairComparison {
  origin: string;
  destination: string;
  routes: RouteComparisonOption[];
}

// NER Airports
export const NER_AIRPORTS: MultiModalHub[] = [
  {
    id: 'air_gau',
    name: 'Lokpriya Gopinath Bordoloi International Airport',
    code: 'GAU / VEGT',
    type: 'airport',
    city: 'Guwahati',
    state: 'Assam',
    lat: 26.1061,
    lng: 91.5859,
    capacityTonnes: 1500,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Air Cargo Officer P. Kalita',
    contactPhone: '+91-361-2840001',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'air_imf',
    name: 'Bir Tikendrajit International Airport',
    code: 'IMF / VEIM',
    type: 'airport',
    city: 'Imphal',
    state: 'Manipur',
    lat: 24.7600,
    lng: 93.8967,
    capacityTonnes: 600,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Relief Logistics In-Charge T. Singh',
    contactPhone: '+91-385-2455069',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'air_dmu',
    name: 'Dimapur Regional Airport',
    code: 'DMU / VEMR',
    type: 'airport',
    city: 'Dimapur',
    state: 'Nagaland',
    lat: 25.8839,
    lng: 93.7712,
    capacityTonnes: 450,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Airport Director K. Jamir',
    contactPhone: '+91-3862-242555',
    helipadAvailable: true,
    coldStorageAvailable: false
  },
  {
    id: 'air_shl',
    name: 'Shillong (Umroi) Airport',
    code: 'SHL / VEBI',
    type: 'airport',
    city: 'Shillong',
    state: 'Meghalaya',
    lat: 25.7036,
    lng: 91.9786,
    capacityTonnes: 300,
    operationalStatus: 'limited_capacity',
    contactOfficer: 'Relief Nodal Officer B. Mukhim',
    contactPhone: '+91-364-2570023',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'air_ajl',
    name: 'Lengpui Airport',
    code: 'AJL / VELP',
    type: 'airport',
    city: 'Aizawl',
    state: 'Mizoram',
    lat: 23.8407,
    lng: 92.6198,
    capacityTonnes: 400,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Aviation Ops Head L. Ralte',
    contactPhone: '+91-389-2573355',
    helipadAvailable: true,
    coldStorageAvailable: false
  },
  {
    id: 'air_ixa',
    name: 'Maharaja Bir Bikram Airport',
    code: 'IXA / VEAT',
    type: 'airport',
    city: 'Agartala',
    state: 'Tripura',
    lat: 23.8869,
    lng: 91.2405,
    capacityTonnes: 700,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Cargo Controller S. Debbarma',
    contactPhone: '+91-381-2342224',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'air_dib',
    name: 'Dibrugarh (Mohanbari) Airport',
    code: 'DIB / VEMN',
    type: 'airport',
    city: 'Dibrugarh',
    state: 'Assam',
    lat: 27.4839,
    lng: 95.0175,
    capacityTonnes: 850,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Upper Assam Air Wing Officer A. Gogoi',
    contactPhone: '+91-373-2382555',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'air_pyg',
    name: 'Pakyong Green Airport',
    code: 'PYG / VEPY',
    type: 'airport',
    city: 'Gangtok / Pakyong',
    state: 'Sikkim',
    lat: 27.2289,
    lng: 88.5911,
    capacityTonnes: 250,
    operationalStatus: 'limited_capacity',
    contactOfficer: 'Sikkim Emergency Cargo Wing P. Bhutia',
    contactPhone: '+91-3592-257100',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'air_ita',
    name: 'Donyi Polo Airport (Hollongi)',
    code: 'HGI / VEHO',
    type: 'airport',
    city: 'Itanagar',
    state: 'Arunachal Pradesh',
    lat: 26.9744,
    lng: 93.6425,
    capacityTonnes: 500,
    operationalStatus: 'fully_operational',
    contactOfficer: 'State Disaster Liaison T. Taba',
    contactPhone: '+91-360-2212345',
    helipadAvailable: true,
    coldStorageAvailable: false
  }
];

// NER Major Logistics Hubs
export const NER_LOGISTICS_HUBS: MultiModalHub[] = [
  {
    id: 'hub_gwh_central',
    name: 'Guwahati Multi-Modal Inland Logistics Park & Depot',
    code: 'HUB-GWH-01',
    type: 'logistics_hub',
    city: 'Guwahati (Amingaon)',
    state: 'Assam',
    lat: 26.1844,
    lng: 91.6853,
    capacityTonnes: 12000,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Depot Commander R. Goswami',
    contactPhone: '+91-361-2688900',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'hub_sil_south',
    name: 'Silchar Southern Barak Logistics Staging Base',
    code: 'HUB-SIL-02',
    type: 'logistics_hub',
    city: 'Silchar',
    state: 'Assam',
    lat: 24.8233,
    lng: 92.8012,
    capacityTonnes: 6500,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Barak Valley Ops In-Charge M. Roy',
    contactPhone: '+91-3842-234889',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'hub_dmu_nag',
    name: 'Dimapur Gateway Relief & Freight Warehouse',
    code: 'HUB-DMU-03',
    type: 'logistics_hub',
    city: 'Dimapur',
    state: 'Nagaland',
    lat: 25.9064,
    lng: 93.7277,
    capacityTonnes: 4800,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Nagaland Civil Supplies Liaison A. Yeptho',
    contactPhone: '+91-3862-231122',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'hub_imp_man',
    name: 'Imphal Valley Central Essential Commodity Hub',
    code: 'HUB-IMP-04',
    type: 'logistics_hub',
    city: 'Imphal (Mantripukhri)',
    state: 'Manipur',
    lat: 24.8450,
    lng: 93.9480,
    capacityTonnes: 3800,
    operationalStatus: 'fully_operational',
    contactOfficer: 'State Logistics Controller N. Meitei',
    contactPhone: '+91-385-2411900',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'hub_aiz_miz',
    name: 'Aizawl Highland Supply Staging Depot',
    code: 'HUB-AIZ-05',
    type: 'logistics_hub',
    city: 'Aizawl (Bawngkawn)',
    state: 'Mizoram',
    lat: 23.7550,
    lng: 92.7350,
    capacityTonnes: 3200,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Highland Logistics Chief K. Sailo',
    contactPhone: '+91-389-2340011',
    helipadAvailable: false,
    coldStorageAvailable: true
  },
  {
    id: 'hub_agt_tri',
    name: 'Agartala Integrated Border Transit & Relief Hub',
    code: 'HUB-AGT-06',
    type: 'logistics_hub',
    city: 'Agartala (Arundhutinagar)',
    state: 'Tripura',
    lat: 23.8200,
    lng: 91.2750,
    capacityTonnes: 4100,
    operationalStatus: 'fully_operational',
    contactOfficer: 'Tripura Essential Goods Officer B. Saha',
    contactPhone: '+91-381-2315678',
    helipadAvailable: true,
    coldStorageAvailable: true
  },
  {
    id: 'hub_ran_sik',
    name: 'Rangpo Sikkim Border Forward Supply Depot',
    code: 'HUB-RAN-07',
    type: 'logistics_hub',
    city: 'Rangpo',
    state: 'Sikkim',
    lat: 27.1767,
    lng: 88.5133,
    capacityTonnes: 2600,
    operationalStatus: 'emergency_only',
    contactOfficer: 'NH-10 Lifeline Officer T. Lepcha',
    contactPhone: '+91-3592-240890',
    helipadAvailable: false,
    coldStorageAvailable: true
  }
];

// NER Railway Lines
export const NER_RAILWAYS: TransitLine[] = [
  {
    id: 'rail_trunk_gwh_dib',
    name: 'Guwahati - Lumding - Dimapur - Dibrugarh Broad Gauge Main Line',
    type: 'railway',
    operator: 'Northeast Frontier Railway (NFR)',
    status: 'active',
    description: 'Double/Single Broad Gauge Spine connecting Upper Assam & Nagaland',
    coordinates: [
      [26.1844, 91.7539], // Guwahati
      [26.1150, 92.1700], // Jagiroad
      [25.7500, 93.1700], // Lumding
      [25.9064, 93.7277], // Dimapur
      [26.5000, 93.9800], // Bokajan
      [26.6500, 94.2200], // Furkating
      [26.7500, 94.2200], // Mariani
      [27.1500, 94.7500], // Simaluguri
      [27.4839, 94.9100], // Dibrugarh Town
      [27.5000, 95.3500]  // Tinsukia
    ]
  },
  {
    id: 'rail_hill_lum_sil_agt',
    name: 'Lumding - Badarpur - Silchar - Agartala Hill Section Railway',
    type: 'railway',
    operator: 'Northeast Frontier Railway (NFR)',
    status: 'restricted',
    description: 'Vital mountain rail lifeline providing bulk fuel and grain transit to Southern Assam, Mizoram & Tripura',
    coordinates: [
      [25.7500, 93.1700], // Lumding
      [25.3200, 93.0800], // Haflong / New Haflong
      [24.9000, 92.6000], // Badarpur
      [24.8233, 92.8012], // Silchar
      [24.5000, 92.3500], // Karimganj
      [24.2500, 92.1500], // Dharmanagar
      [24.0000, 91.8000], // Kumarghat
      [23.9000, 91.5000], // Teliamura
      [23.8200, 91.2750]  // Agartala
    ]
  }
];

// NER Waterways
export const NER_WATERWAYS: TransitLine[] = [
  {
    id: 'water_nw2_brahmaputra',
    name: 'National Waterway-2 (Brahmaputra River Corridor)',
    type: 'waterway',
    operator: 'Inland Waterways Authority of India (IWAI)',
    status: 'active',
    description: '891 km navigable river highway used for emergency heavy machinery & bulk foodgrain barge transit when roads are washed out.',
    coordinates: [
      [26.0200, 89.9700], // Dhubri Port
      [26.1400, 90.6200], // Goalpara
      [26.1844, 91.7300], // Pandu Port (Guwahati)
      [26.6200, 92.8000], // Tezpur Port
      [26.6300, 93.0500], // Silghat
      [26.8500, 94.2000], // Neamati Ghat (Jorhat)
      [27.4839, 94.9100], // Dibrugarh Bogibeel Terminal
      [27.8000, 95.6500]  // Sadiya / Oriumghat
    ]
  }
];

// Weather Data for NER States
export const REGIONAL_WEATHER_DATA: RegionalWeatherCity[] = [
  {
    city: 'Guwahati',
    state: 'Assam',
    temperatureC: 28,
    condition: 'Light Rain',
    humidityPct: 89,
    windSpeedKmh: 12,
    visibilityKm: 8,
    rainfall24hMm: 42.5,
    airQualityIndex: 32,
    icon: 'cloud-rain',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 32, tempLow: 25, condition: 'Scattered Showers', precipitationChance: 75 },
      { day: 'Wed', date: '29 Aug', tempHigh: 31, tempLow: 25, condition: 'Heavy Rain', precipitationChance: 90 },
      { day: 'Thu', date: '30 Aug', tempHigh: 33, tempLow: 26, condition: 'Thunderstorm', precipitationChance: 80 },
      { day: 'Fri', date: '31 Aug', tempHigh: 32, tempLow: 25, condition: 'Light Rain', precipitationChance: 60 }
    ]
  },
  {
    city: 'Shillong',
    state: 'Meghalaya',
    temperatureC: 19,
    condition: 'Heavy Mist & Rain',
    humidityPct: 94,
    windSpeedKmh: 14,
    visibilityKm: 3,
    rainfall24hMm: 118.0,
    airQualityIndex: 18,
    icon: 'cloud-fog',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 22, tempLow: 17, condition: 'Dense Fog & Rain', precipitationChance: 95 },
      { day: 'Wed', date: '29 Aug', tempHigh: 21, tempLow: 16, condition: 'Heavy Rain', precipitationChance: 90 },
      { day: 'Thu', date: '30 Aug', tempHigh: 22, tempLow: 17, condition: 'Showers', precipitationChance: 70 },
      { day: 'Fri', date: '31 Aug', tempHigh: 23, tempLow: 18, condition: 'Cloudy', precipitationChance: 50 }
    ]
  },
  {
    city: 'Imphal',
    state: 'Manipur',
    temperatureC: 25,
    condition: 'Overcast & Drizzle',
    humidityPct: 82,
    windSpeedKmh: 8,
    visibilityKm: 9,
    rainfall24hMm: 28.0,
    airQualityIndex: 25,
    icon: 'cloud',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 28, tempLow: 21, condition: 'Overcast', precipitationChance: 45 },
      { day: 'Wed', date: '29 Aug', tempHigh: 29, tempLow: 22, condition: 'Passing Showers', precipitationChance: 55 },
      { day: 'Thu', date: '30 Aug', tempHigh: 27, tempLow: 20, condition: 'Rain', precipitationChance: 70 },
      { day: 'Fri', date: '31 Aug', tempHigh: 28, tempLow: 21, condition: 'Partly Cloudy', precipitationChance: 40 }
    ]
  },
  {
    city: 'Aizawl',
    state: 'Mizoram',
    temperatureC: 22,
    condition: 'Scattered Monsoon Rain',
    humidityPct: 90,
    windSpeedKmh: 10,
    visibilityKm: 6,
    rainfall24hMm: 64.0,
    airQualityIndex: 20,
    icon: 'cloud-rain',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 25, tempLow: 19, condition: 'Showers', precipitationChance: 85 },
      { day: 'Wed', date: '29 Aug', tempHigh: 24, tempLow: 18, condition: 'Rain / Landslide Alert', precipitationChance: 90 },
      { day: 'Thu', date: '30 Aug', tempHigh: 25, tempLow: 19, condition: 'Thunderstorm', precipitationChance: 75 },
      { day: 'Fri', date: '31 Aug', tempHigh: 26, tempLow: 20, condition: 'Light Rain', precipitationChance: 60 }
    ]
  },
  {
    city: 'Gangtok',
    state: 'Sikkim',
    temperatureC: 16,
    condition: 'Continuous Mountain Rain',
    humidityPct: 96,
    windSpeedKmh: 15,
    visibilityKm: 4,
    rainfall24hMm: 145.0,
    airQualityIndex: 15,
    icon: 'cloud-lightning',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 18, tempLow: 14, condition: 'Heavy Incline Rain', precipitationChance: 95 },
      { day: 'Wed', date: '29 Aug', tempHigh: 17, tempLow: 13, condition: 'Cloudburst Warning', precipitationChance: 95 },
      { day: 'Thu', date: '30 Aug', tempHigh: 19, tempLow: 15, condition: 'Rain', precipitationChance: 80 },
      { day: 'Fri', date: '31 Aug', tempHigh: 20, tempLow: 15, condition: 'Showers', precipitationChance: 65 }
    ]
  },
  {
    city: 'Itanagar',
    state: 'Arunachal Pradesh',
    temperatureC: 24,
    condition: 'Thunderstorms & Rain',
    humidityPct: 91,
    windSpeedKmh: 18,
    visibilityKm: 5,
    rainfall24hMm: 88.0,
    airQualityIndex: 22,
    icon: 'cloud-lightning',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 27, tempLow: 21, condition: 'Thunderstorm', precipitationChance: 90 },
      { day: 'Wed', date: '29 Aug', tempHigh: 26, tempLow: 20, condition: 'Heavy Rain', precipitationChance: 85 },
      { day: 'Thu', date: '30 Aug', tempHigh: 28, tempLow: 22, condition: 'Scattered Showers', precipitationChance: 65 },
      { day: 'Fri', date: '31 Aug', tempHigh: 29, tempLow: 23, condition: 'Passing Rain', precipitationChance: 50 }
    ]
  },
  {
    city: 'Kohima',
    state: 'Nagaland',
    temperatureC: 20,
    condition: 'Fog & Intermittent Rain',
    humidityPct: 88,
    windSpeedKmh: 9,
    visibilityKm: 4,
    rainfall24hMm: 52.0,
    airQualityIndex: 21,
    icon: 'cloud-fog',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 23, tempLow: 17, condition: 'Fog / Rain', precipitationChance: 75 },
      { day: 'Wed', date: '29 Aug', tempHigh: 22, tempLow: 16, condition: 'Showers', precipitationChance: 80 },
      { day: 'Thu', date: '30 Aug', tempHigh: 24, tempLow: 18, condition: 'Partly Cloudy', precipitationChance: 45 },
      { day: 'Fri', date: '31 Aug', tempHigh: 25, tempLow: 18, condition: 'Passing Showers', precipitationChance: 40 }
    ]
  },
  {
    city: 'Agartala',
    state: 'Tripura',
    temperatureC: 29,
    condition: 'Partly Cloudy & Humid',
    humidityPct: 78,
    windSpeedKmh: 11,
    visibilityKm: 10,
    rainfall24hMm: 12.0,
    airQualityIndex: 38,
    icon: 'cloud-sun',
    forecastDays: [
      { day: 'Tue', date: '28 Aug', tempHigh: 33, tempLow: 26, condition: 'Partly Cloudy', precipitationChance: 35 },
      { day: 'Wed', date: '29 Aug', tempHigh: 32, tempLow: 25, condition: 'Passing Showers', precipitationChance: 50 },
      { day: 'Thu', date: '30 Aug', tempHigh: 33, tempLow: 26, condition: 'Scattered Rain', precipitationChance: 55 },
      { day: 'Fri', date: '31 Aug', tempHigh: 34, tempLow: 27, condition: 'Sun & Clouds', precipitationChance: 30 }
    ]
  }
];

// Route Comparison Matrix Pairs
export const ROUTE_COMPARISONS: RoutePairComparison[] = [
  {
    origin: 'Guwahati',
    destination: 'Imphal',
    routes: [
      {
        id: 'rt_gwh_imp_nh37',
        name: 'Route A (NH-37)',
        via: 'via Kaziranga - Jorhat - Dimapur - Kohima',
        distanceKm: 268,
        durationFormatted: '5h 20m',
        durationMins: 320,
        riskScore: 18,
        statusCategory: 'Good',
        recommendationBadge: 'Best Route',
        reliabilityPct: 92,
        floodRisk: 22,
        landslideRisk: 15,
        roadCondition: 85,
        medicalFacilitiesCount: 8,
        reliefCampsEnRoute: 4,
        whyPoints: [
          'Lower flood and landslide risk along paved highway',
          'Better road condition (dual carriageway along 70% of stretch)',
          'Less traffic congestion & dedicated green emergency corridor',
          'Multiple medical facilities & trauma centers available'
        ]
      },
      {
        id: 'rt_gwh_imp_nh129',
        name: 'Route B (via NH-129)',
        via: 'via Lumding - Diphu - Bokajan - Kohima',
        distanceKm: 312,
        durationFormatted: '6h 10m',
        durationMins: 370,
        riskScore: 42,
        statusCategory: 'Moderate',
        recommendationBadge: 'Alternative',
        reliabilityPct: 78,
        floodRisk: 45,
        landslideRisk: 38,
        roadCondition: 68,
        medicalFacilitiesCount: 5,
        reliefCampsEnRoute: 2,
        whyPoints: [
          'Secondary pass with moderate gradient',
          'Single lane sections between Lumding and Diphu',
          'Passable for medium tonnage relief trucks (up to 16T)',
          'Fuel depots available at regular 45km intervals'
        ]
      },
      {
        id: 'rt_gwh_imp_nh2',
        name: 'Route C (via NH-2)',
        via: 'via Silchar - Jiribam - Noney Mountain Cut',
        distanceKm: 345,
        durationFormatted: '7h 05m',
        durationMins: 425,
        riskScore: 78,
        statusCategory: 'High Risk',
        recommendationBadge: 'Avoid',
        reliabilityPct: 45,
        floodRisk: 72,
        landslideRisk: 84,
        roadCondition: 35,
        medicalFacilitiesCount: 3,
        reliefCampsEnRoute: 1,
        whyPoints: [
          'Active landslide warnings active between Jiribam and Noney',
          'Severe mud saturation from 24h rainfall (>120mm)',
          'Emergency convoy movement suspended by district authority',
          'Use Route A or B for high-priority lifelines'
        ]
      }
    ]
  },
  {
    origin: 'Guwahati',
    destination: 'Silchar',
    routes: [
      {
        id: 'rt_gwh_sil_lumding',
        name: 'Route A (via Lumding - Haflong NH-27/54)',
        via: 'via Jagiroad - Lumding - Dima Hasao Green Pass',
        distanceKm: 348,
        durationFormatted: '8h 45m',
        durationMins: 525,
        riskScore: 32,
        statusCategory: 'Good',
        recommendationBadge: 'Best Route',
        reliabilityPct: 88,
        floodRisk: 30,
        landslideRisk: 34,
        roadCondition: 78,
        medicalFacilitiesCount: 6,
        reliefCampsEnRoute: 3,
        whyPoints: [
          'Reinforced bypass around unstable Dima Hasao hill slopes',
          'Police escort available for medical oxygen and medicine convoys',
          'Reliable bridge crossings inspected 4h ago by BRO'
        ]
      },
      {
        id: 'rt_gwh_sil_nh6',
        name: 'Route B (NH-6 via Jowai - Sonapur)',
        via: 'via Shillong - Jowai - Sonapur Tunnel',
        distanceKm: 310,
        durationFormatted: '9h 30m',
        durationMins: 570,
        riskScore: 75,
        statusCategory: 'High Risk',
        recommendationBadge: 'Avoid',
        reliabilityPct: 52,
        floodRisk: 65,
        landslideRisk: 88,
        roadCondition: 42,
        medicalFacilitiesCount: 5,
        reliefCampsEnRoute: 2,
        whyPoints: [
          'Active Sonapur tunnel mudslide clearing operations in progress',
          'Heavy fog & single-lane intermittent convoy queue (>3 hrs delay)',
          'High risk for heavy articulated fuel carriers'
        ]
      }
    ]
  },
  {
    origin: 'Silchar',
    destination: 'Aizawl',
    routes: [
      {
        id: 'rt_sil_aiz_nh306',
        name: 'Route A (NH-306 Direct Lifeline)',
        via: 'via Vairengte - Kolasib - Sairang Bypass',
        distanceKm: 180,
        durationFormatted: '5h 30m',
        durationMins: 330,
        riskScore: 28,
        statusCategory: 'Good',
        recommendationBadge: 'Best Route',
        reliabilityPct: 86,
        floodRisk: 25,
        landslideRisk: 30,
        roadCondition: 82,
        medicalFacilitiesCount: 4,
        reliefCampsEnRoute: 3,
        whyPoints: [
          'Primary supply corridor into Mizoram highland plateau',
          'Road clear of active landslides; NDRF road crew on standby',
          '24x7 green emergency lane for fuel and oxygen tankers'
        ]
      },
      {
        id: 'rt_sil_aiz_old',
        name: 'Route B (Old Mountain Ridge Link)',
        via: 'via Bilkhawthlir - Ratu - Darlawn',
        distanceKm: 215,
        durationFormatted: '7h 15m',
        durationMins: 435,
        riskScore: 72,
        statusCategory: 'High Risk',
        recommendationBadge: 'Avoid',
        reliabilityPct: 42,
        floodRisk: 60,
        landslideRisk: 79,
        roadCondition: 38,
        medicalFacilitiesCount: 2,
        reliefCampsEnRoute: 1,
        whyPoints: [
          'Narrow hairpin turns unsuitable for heavy logistics trucks',
          'Multiple water runoffs across pavement',
          'Severe landslide hazard during monsoon night hours'
        ]
      }
    ]
  }
];

// Live alerts matching the image
export const DASHBOARD_ALERTS = [
  {
    id: 'alt_rain_01',
    title: 'Heavy Rainfall Alert',
    location: 'Assam, Meghalaya',
    timeAgo: '2 hrs ago',
    severity: 'Moderate',
    icon: 'cloud-rain',
    color: 'amber'
  },
  {
    id: 'alt_block_02',
    title: 'Road Blockage Reported',
    location: 'NH-06, Jiribam - Imphal',
    timeAgo: '45 min ago',
    severity: 'High',
    icon: 'alert-triangle',
    color: 'red'
  },
  {
    id: 'alt_slide_03',
    title: 'Landslide Risk',
    location: 'Mizoram, Aizawl District',
    timeAgo: '1 hr ago',
    severity: 'Moderate',
    icon: 'trending-up',
    color: 'amber'
  },
  {
    id: 'alt_flood_04',
    title: 'Flood Warning',
    location: 'Brahmaputra Basin, Assam',
    timeAgo: '30 min ago',
    severity: 'High',
    icon: 'waves',
    color: 'red'
  }
];

// Live tracked vehicles matching the dashboard image
export const DASHBOARD_LIVE_VEHICLES = [
  {
    id: 'v_live_1',
    registration: 'AS01AB1234',
    regNumber: 'AS01AB1234',
    cargoType: 'Medicine Delivery',
    cargo: 'Medicine Delivery',
    route: 'Guwahati -> Imphal',
    origin: 'Guwahati',
    destination: 'Imphal',
    status: 'On Route',
    speedKmh: 62,
    color: 'emerald'
  },
  {
    id: 'v_live_2',
    registration: 'AS02CD5678',
    regNumber: 'AS02CD5678',
    cargoType: 'Relief Materials',
    cargo: 'Relief Materials',
    route: 'Silchar -> Aizawl',
    origin: 'Silchar',
    destination: 'Aizawl',
    status: 'On Route',
    speedKmh: 48,
    color: 'emerald'
  },
  {
    id: 'v_live_3',
    registration: 'NL07EF9101',
    regNumber: 'NL07EF9101',
    cargoType: 'Food Supplies',
    cargo: 'Food Supplies',
    route: 'Dimapur -> Kohima',
    origin: 'Dimapur',
    destination: 'Kohima',
    status: 'On Route',
    speedKmh: 55,
    color: 'emerald'
  },
  {
    id: 'v_live_4',
    registration: 'TR01GH1122',
    regNumber: 'TR01GH1122',
    cargoType: 'Water Supply',
    cargo: 'Water Supply',
    route: 'Agartala -> Udaipur',
    origin: 'Agartala',
    destination: 'Udaipur',
    status: 'On Route',
    speedKmh: 50,
    color: 'emerald'
  }
];

export const LIVE_VEHICLE_TRACKS = DASHBOARD_LIVE_VEHICLES;

import { 
  HighwayRoute, 
  TrackedVehicle, 
  EssentialDelivery, 
  FieldIncidentReport, 
  AiRiskPrediction, 
  SystemAlert, 
  ReliefLocation, 
  UserProfile,
  DisasterModeState 
} from '../types.js';

export const SEED_USERS: UserProfile[] = [
  {
    id: 'usr_gov_admin_01',
    name: 'Dr. Debabrata Saikia',
    email: 'admin.saikia@ner-logistics.gov.in',
    role: 'gov_admin',
    designation: 'Principal Disaster Logistics Commissioner',
    district: 'Kamrup Metropolitan (Guwahati)',
    state: 'Assam',
    badgeNumber: 'NER-ADM-8801',
    department: 'North Eastern Council & State Disaster Management Authority'
  },
  {
    id: 'usr_field_off_01',
    name: 'Inspector Lobsang Dorjee',
    email: 'field.dorjee@ner-logistics.gov.in',
    role: 'field_officer',
    designation: 'Senior Highway Patrol & Hazard Verification Officer',
    district: 'East Khasi Hills (Shillong)',
    state: 'Meghalaya',
    badgeNumber: 'NER-FLD-4412',
    department: 'Border Roads Organisation / PWD Rapid Response'
  },
  {
    id: 'usr_logistics_op_01',
    name: 'Rajen Boro',
    email: 'ops.boro@ner-logistics.gov.in',
    role: 'logistics_operator',
    designation: 'Central Supply Fleet Dispatcher',
    district: 'Guwahati Logistics Hub',
    state: 'Assam',
    badgeNumber: 'NER-OPS-1190',
    department: 'National Essential Goods Logistics Command'
  }
];

export const SEED_ROUTES: HighwayRoute[] = [
  {
    id: 'rt_nh6_gwh_sil',
    name: 'Guwahati - Shillong - Silchar Corridor (NH-6)',
    corridorCode: 'NH-6',
    state: 'Assam / Meghalaya',
    originCity: 'Guwahati',
    destinationCity: 'Silchar',
    originCoords: { lat: 26.1445, lng: 91.7362 },
    destCoords: { lat: 24.8333, lng: 92.7789 },
    waypoints: [
      [26.1445, 91.7362], // Guwahati
      [25.9610, 91.8845], // Nongpoh
      [25.5788, 91.8933], // Shillong
      [25.4484, 92.2033], // Jowai
      [25.1320, 92.3680], // Sonapur (Landslide prone pass)
      [24.8980, 92.5850], // Badarpur
      [24.8333, 92.7789]  // Silchar
    ],
    distanceKm: 312.5,
    typicalDurationMins: 420, // 7h
    currentDurationMins: 585, // 9h 45m due to mudslides
    status: 'high_risk',
    healthScore: 42,
    factors: {
      rainfallRisk: 78,
      floodRisk: 62,
      landslideRisk: 84,
      roadCondition: 55,
      traffic: 68,
      historicalIncidents: 82,
      fieldVerification: 90,
      currentAccessibility: 38
    },
    lastInspectedAt: '2026-08-27T18:30:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: false,
    alternativeRouteIds: ['rt_alt_gwh_haflong_sil'],
    blockageReason: 'Severe mudslide at Sonapur tunnel bypass; single-lane crawl for heavy vehicles.'
  },
  {
    id: 'rt_alt_gwh_haflong_sil',
    name: 'Guwahati - Nagaon - Lumding - Haflong - Silchar (NH-27 / NH-54 bypass)',
    corridorCode: 'NH-27/54',
    state: 'Assam',
    originCity: 'Guwahati',
    destinationCity: 'Silchar',
    originCoords: { lat: 26.1445, lng: 91.7362 },
    destCoords: { lat: 24.8333, lng: 92.7789 },
    waypoints: [
      [26.1445, 91.7362], // Guwahati
      [26.3450, 92.6840], // Nagaon
      [25.7510, 93.1700], // Lumding
      [25.1680, 93.0180], // Haflong Hill Section
      [24.8333, 92.7789]  // Silchar
    ],
    distanceKm: 348.0,
    typicalDurationMins: 460,
    currentDurationMins: 480,
    status: 'open',
    healthScore: 84,
    factors: {
      rainfallRisk: 28,
      floodRisk: 22,
      landslideRisk: 30,
      roadCondition: 82,
      traffic: 35,
      historicalIncidents: 40,
      fieldVerification: 95,
      currentAccessibility: 88
    },
    lastInspectedAt: '2026-08-27T19:15:00Z',
    terrainType: 'Plateau Pass',
    criticalSupplyUsable: true,
    alternativeRouteIds: ['rt_nh6_gwh_sil']
  },
  {
    id: 'rt_nh27_gwh_dib',
    name: 'Guwahati - Kaziranga - Jorhat - Dibrugarh Highway (NH-27)',
    corridorCode: 'NH-27',
    state: 'Assam',
    originCity: 'Guwahati',
    destinationCity: 'Dibrugarh',
    originCoords: { lat: 26.1445, lng: 91.7362 },
    destCoords: { lat: 27.4728, lng: 94.9120 },
    waypoints: [
      [26.1445, 91.7362], // Guwahati
      [26.3450, 92.6840], // Nagaon
      [26.5850, 93.4120], // Kaziranga Valley
      [26.7509, 94.2037], // Jorhat
      [27.1850, 94.6980], // Sivasagar
      [27.4728, 94.9120]  // Dibrugarh
    ],
    distanceKm: 440.0,
    typicalDurationMins: 540,
    currentDurationMins: 610,
    status: 'caution',
    healthScore: 68,
    factors: {
      rainfallRisk: 65,
      floodRisk: 72,
      landslideRisk: 15,
      roadCondition: 70,
      traffic: 45,
      historicalIncidents: 60,
      fieldVerification: 88,
      currentAccessibility: 65
    },
    lastInspectedAt: '2026-08-27T17:45:00Z',
    terrainType: 'River Valley Basin',
    criticalSupplyUsable: true,
    alternativeRouteIds: ['rt_nh15_north_bank']
  },
  {
    id: 'rt_nh15_north_bank',
    name: 'Guwahati - Mangaldai - Tezpur - North Lakhimpur - Dibrugarh (NH-15)',
    corridorCode: 'NH-15',
    state: 'Assam (North Bank)',
    originCity: 'Guwahati',
    destinationCity: 'Dibrugarh',
    originCoords: { lat: 26.1445, lng: 91.7362 },
    destCoords: { lat: 27.4728, lng: 94.9120 },
    waypoints: [
      [26.1445, 91.7362], // Guwahati
      [26.4380, 92.0350], // Mangaldai
      [26.6528, 92.7926], // Tezpur
      [27.2360, 94.1050], // North Lakhimpur
      [27.4728, 94.9120]  // Dibrugarh via Bogibeel Bridge
    ],
    distanceKm: 462.0,
    typicalDurationMins: 570,
    currentDurationMins: 580,
    status: 'open',
    healthScore: 81,
    factors: {
      rainfallRisk: 34,
      floodRisk: 38,
      landslideRisk: 10,
      roadCondition: 85,
      traffic: 30,
      historicalIncidents: 35,
      fieldVerification: 90,
      currentAccessibility: 85
    },
    lastInspectedAt: '2026-08-27T16:00:00Z',
    terrainType: 'River Valley Basin',
    criticalSupplyUsable: true,
    alternativeRouteIds: ['rt_nh27_gwh_dib']
  },
  {
    id: 'rt_nh10_slg_gtk',
    name: 'Siliguri - Sevoke - Teesta - Gangtok Lifeline (NH-10)',
    corridorCode: 'NH-10',
    state: 'West Bengal / Sikkim',
    originCity: 'Siliguri',
    destinationCity: 'Gangtok',
    originCoords: { lat: 26.7271, lng: 88.3953 },
    destCoords: { lat: 27.3389, lng: 88.6065 },
    waypoints: [
      [26.7271, 88.3953], // Siliguri
      [26.8850, 88.4720], // Sevoke Coronation Bridge
      [27.0580, 88.4350], // Teesta Bazaar (Sinking zone)
      [27.1760, 88.5140], // Rangpo Checkpost
      [27.2400, 88.5180], // Singtam
      [27.3389, 88.6065]  // Gangtok
    ],
    distanceKm: 114.0,
    typicalDurationMins: 210,
    currentDurationMins: 380,
    status: 'blocked',
    healthScore: 24,
    factors: {
      rainfallRisk: 92,
      floodRisk: 88,
      landslideRisk: 96,
      roadCondition: 20,
      traffic: 85,
      historicalIncidents: 95,
      fieldVerification: 98,
      currentAccessibility: 12
    },
    lastInspectedAt: '2026-08-27T20:10:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: false,
    alternativeRouteIds: ['rt_alt_slg_lava_gtk'],
    blockageReason: 'Massive rockfall and roadbed subsidence at 29th Mile (Teesta Valley). Impassable.'
  },
  {
    id: 'rt_alt_slg_lava_gtk',
    name: 'Siliguri - Gorubathan - Lava - Pedong - Reshi - Gangtok Bypass',
    corridorCode: 'Lava-Bypass',
    state: 'West Bengal / Sikkim',
    originCity: 'Siliguri',
    destinationCity: 'Gangtok',
    originCoords: { lat: 26.7271, lng: 88.3953 },
    destCoords: { lat: 27.3389, lng: 88.6065 },
    waypoints: [
      [26.7271, 88.3953], // Siliguri
      [26.9680, 88.7050], // Gorubathan
      [27.0850, 88.6620], // Lava Pass
      [27.1450, 88.6180], // Pedong
      [27.1820, 88.5700], // Reshi Border
      [27.3389, 88.6065]  // Gangtok
    ],
    distanceKm: 158.0,
    typicalDurationMins: 320,
    currentDurationMins: 335,
    status: 'open',
    healthScore: 79,
    factors: {
      rainfallRisk: 42,
      floodRisk: 18,
      landslideRisk: 38,
      roadCondition: 78,
      traffic: 40,
      historicalIncidents: 45,
      fieldVerification: 92,
      currentAccessibility: 82
    },
    lastInspectedAt: '2026-08-27T19:30:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: true,
    alternativeRouteIds: ['rt_nh10_slg_gtk']
  },
  {
    id: 'rt_nh29_dim_kma_imp',
    name: 'Dimapur - Kohima - Senapati - Imphal Corridor (NH-29/102)',
    corridorCode: 'NH-29',
    state: 'Nagaland / Manipur',
    originCity: 'Dimapur',
    destinationCity: 'Imphal',
    originCoords: { lat: 25.9044, lng: 93.7273 },
    destCoords: { lat: 24.8170, lng: 93.9368 },
    waypoints: [
      [25.9044, 93.7273], // Dimapur
      [25.7500, 93.8800], // Medziphema
      [25.6701, 94.1077], // Kohima
      [25.2680, 94.0200], // Senapati
      [24.9920, 93.9450], // Kangpokpi
      [24.8170, 93.9368]  // Imphal Valley
    ],
    distanceKm: 215.0,
    typicalDurationMins: 330,
    currentDurationMins: 390,
    status: 'caution',
    healthScore: 61,
    factors: {
      rainfallRisk: 58,
      floodRisk: 32,
      landslideRisk: 68,
      roadCondition: 62,
      traffic: 50,
      historicalIncidents: 72,
      fieldVerification: 85,
      currentAccessibility: 64
    },
    lastInspectedAt: '2026-08-27T18:00:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: true,
    alternativeRouteIds: ['rt_nh37_sil_jir_imp']
  },
  {
    id: 'rt_nh37_sil_jir_imp',
    name: 'Silchar - Jiribam - Noney - Imphal Highway (NH-37)',
    corridorCode: 'NH-37',
    state: 'Assam / Manipur',
    originCity: 'Silchar',
    destinationCity: 'Imphal',
    originCoords: { lat: 24.8333, lng: 92.7789 },
    destCoords: { lat: 24.8170, lng: 93.9368 },
    waypoints: [
      [24.8333, 92.7789], // Silchar
      [24.8020, 93.1200], // Jiribam
      [24.8250, 93.4800], // Noney Bridge sector
      [24.8170, 93.9368]  // Imphal
    ],
    distanceKm: 222.0,
    typicalDurationMins: 360,
    currentDurationMins: 375,
    status: 'open',
    healthScore: 76,
    factors: {
      rainfallRisk: 45,
      floodRisk: 35,
      landslideRisk: 48,
      roadCondition: 75,
      traffic: 32,
      historicalIncidents: 52,
      fieldVerification: 90,
      currentAccessibility: 78
    },
    lastInspectedAt: '2026-08-27T17:15:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: true,
    alternativeRouteIds: ['rt_nh29_dim_kma_imp']
  },
  {
    id: 'rt_nh13_ita_zir_pas',
    name: 'Trans-Arunachal Highway (Itanagar - Ziro - Pasighat NH-13)',
    corridorCode: 'NH-13',
    state: 'Arunachal Pradesh',
    originCity: 'Itanagar',
    destinationCity: 'Pasighat',
    originCoords: { lat: 27.0844, lng: 93.6053 },
    destCoords: { lat: 28.0664, lng: 95.3268 },
    waypoints: [
      [27.0844, 93.6053], // Itanagar
      [27.5340, 93.8290], // Ziro Valley
      [27.9850, 94.2250], // Daporijo
      [28.1680, 94.7550], // Along / Aalo
      [28.0664, 95.3268]  // Pasighat
    ],
    distanceKm: 385.0,
    typicalDurationMins: 620,
    currentDurationMins: 645,
    status: 'caution',
    healthScore: 65,
    factors: {
      rainfallRisk: 62,
      floodRisk: 40,
      landslideRisk: 60,
      roadCondition: 70,
      traffic: 20,
      historicalIncidents: 65,
      fieldVerification: 80,
      currentAccessibility: 68
    },
    lastInspectedAt: '2026-08-27T15:30:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: true,
    alternativeRouteIds: []
  },
  {
    id: 'rt_nh306_sil_aiz',
    name: 'Silchar - Vairengte - Kolasib - Aizawl Lifeline (NH-306)',
    corridorCode: 'NH-306',
    state: 'Assam / Mizoram',
    originCity: 'Silchar',
    destinationCity: 'Aizawl',
    originCoords: { lat: 24.8333, lng: 92.7789 },
    destCoords: { lat: 23.7271, lng: 92.7176 },
    waypoints: [
      [24.8333, 92.7789], // Silchar
      [24.5120, 92.7560], // Vairengte Checkgate
      [24.2250, 92.6780], // Kolasib
      [23.9450, 92.7020], // Sairang
      [23.7271, 92.7176]  // Aizawl
    ],
    distanceKm: 172.0,
    typicalDurationMins: 310,
    currentDurationMins: 325,
    status: 'open',
    healthScore: 82,
    factors: {
      rainfallRisk: 38,
      floodRisk: 20,
      landslideRisk: 35,
      roadCondition: 80,
      traffic: 35,
      historicalIncidents: 42,
      fieldVerification: 94,
      currentAccessibility: 85
    },
    lastInspectedAt: '2026-08-27T18:40:00Z',
    terrainType: 'Mountainous Hills',
    criticalSupplyUsable: true,
    alternativeRouteIds: []
  }
];

export const SEED_VEHICLES: TrackedVehicle[] = [
  {
    id: 'veh_oxy_01',
    registrationNumber: 'AS-01-GC-9012',
    vehicleType: 'Heavy Tanker',
    driverName: 'Pranab Gogoi',
    driverPhone: '+91 94350-12891',
    currentLat: 25.9610,
    currentLng: 91.8845, // near Nongpoh on NH-6
    speedKmh: 28.5,
    heading: 145,
    routeId: 'rt_nh6_gwh_sil',
    routeName: 'Guwahati - Shillong - Silchar Corridor (NH-6)',
    origin: 'Guwahati Oxygen Refill Plant',
    destination: 'Silchar Civil Hospital',
    status: 'rerouted',
    etaMins: 410,
    cargo: {
      name: 'Liquid Medical Oxygen (LMO 12,000 Liters)',
      category: 'Oxygen Cylinders',
      weightTons: 14.5,
      priority: 'CRITICAL',
      deliveryId: 'del_001',
      temperatureSensitive: true,
      temperatureCelsius: -183.0
    },
    fuelLevelPct: 82,
    lastPing: '2026-08-27T20:50:12Z',
    routeHealthAtLocation: 42
  },
  {
    id: 'veh_med_02',
    registrationNumber: 'ML-05-AB-3341',
    vehicleType: 'Refrigerated Medical Truck',
    driverName: 'Wanphrang Lyngdoh',
    driverPhone: '+91 98620-44910',
    currentLat: 25.1680,
    currentLng: 93.0180, // near Haflong on alternative bypass
    speedKmh: 46.0,
    heading: 160,
    routeId: 'rt_alt_gwh_haflong_sil',
    routeName: 'Guwahati - Nagaon - Lumding - Haflong - Silchar (NH-27 / NH-54 bypass)',
    origin: 'Guwahati Central Drug Store',
    destination: 'Tripura State Medical Depot, Agartala',
    status: 'en_route',
    etaMins: 215,
    cargo: {
      name: 'Anti-Venom, Blood Plasma & Emergency Vaccines',
      category: 'Medicines',
      weightTons: 3.2,
      priority: 'CRITICAL',
      deliveryId: 'del_002',
      temperatureSensitive: true,
      temperatureCelsius: 4.2
    },
    fuelLevelPct: 74,
    lastPing: '2026-08-27T20:51:00Z',
    routeHealthAtLocation: 84
  },
  {
    id: 'veh_food_03',
    registrationNumber: 'SK-01-D-5182',
    vehicleType: 'All-Terrain 4x4 Truck',
    driverName: 'Tenzing Bhutia',
    driverPhone: '+91 97330-88123',
    currentLat: 27.0850,
    currentLng: 88.6620, // Lava Pass bypass
    speedKmh: 34.0,
    heading: 35,
    routeId: 'rt_alt_slg_lava_gtk',
    routeName: 'Siliguri - Gorubathan - Lava - Pedong - Reshi - Gangtok Bypass',
    origin: 'Siliguri Food Corporation Depot',
    destination: 'STNM Multi-Speciality Hospital, Gangtok',
    status: 'en_route',
    etaMins: 140,
    cargo: {
      name: 'Essential Rice, Pulses & High-Calorie Disaster Ration Kits',
      category: 'Disaster Relief Food',
      weightTons: 7.8,
      priority: 'HIGH',
      deliveryId: 'del_003',
      temperatureSensitive: false
    },
    fuelLevelPct: 65,
    lastPing: '2026-08-27T20:49:30Z',
    routeHealthAtLocation: 79
  },
  {
    id: 'veh_wat_04',
    registrationNumber: 'NL-07-C-7210',
    vehicleType: 'Heavy Tanker',
    driverName: 'Kevichusa Angami',
    driverPhone: '+91 94020-55112',
    currentLat: 25.6701,
    currentLng: 94.1077, // Kohima
    speedKmh: 0.0,
    heading: 180,
    routeId: 'rt_nh29_dim_kma_imp',
    routeName: 'Dimapur - Kohima - Senapati - Imphal Corridor (NH-29)',
    origin: 'Dimapur Municipal Water Plant',
    destination: 'Imphal RIMS Relief Center',
    status: 'stopped',
    etaMins: 190,
    cargo: {
      name: 'Purified Potable Drinking Water (10,000 Liters)',
      category: 'Drinking Water',
      weightTons: 10.0,
      priority: 'HIGH',
      deliveryId: 'del_004',
      temperatureSensitive: false
    },
    fuelLevelPct: 88,
    lastPing: '2026-08-27T20:48:15Z',
    routeHealthAtLocation: 61
  },
  {
    id: 'veh_she_05',
    registrationNumber: 'AR-01-T-1904',
    vehicleType: 'Relief Supply Convoy',
    driverName: 'Tage Tado',
    driverPhone: '+91 94360-33290',
    currentLat: 27.5340,
    currentLng: 93.8290, // Ziro
    speedKmh: 42.0,
    heading: 65,
    routeId: 'rt_nh13_ita_zir_pas',
    routeName: 'Trans-Arunachal Highway (NH-13)',
    origin: 'Itanagar Disaster Warehouse',
    destination: 'Pasighat Flood Shelter #2',
    status: 'en_route',
    etaMins: 360,
    cargo: {
      name: 'Tarpaulins, Waterproof Tents & Solar Lanterns',
      category: 'Emergency Shelter Kits',
      weightTons: 5.5,
      priority: 'HIGH',
      deliveryId: 'del_005',
      temperatureSensitive: false
    },
    fuelLevelPct: 59,
    lastPing: '2026-08-27T20:52:10Z',
    routeHealthAtLocation: 65
  },
  {
    id: 'veh_gen_06',
    registrationNumber: 'AS-11-BC-6721',
    vehicleType: 'Flatbed Carrier',
    driverName: 'Suraj Chetri',
    driverPhone: '+91 98540-77612',
    currentLat: 26.5850,
    currentLng: 93.4120, // Kaziranga Valley
    speedKmh: 52.0,
    heading: 80,
    routeId: 'rt_nh27_gwh_dib',
    routeName: 'Guwahati - Kaziranga - Jorhat - Dibrugarh Highway (NH-27)',
    origin: 'Guwahati Industrial Estate',
    destination: 'Dibrugarh Sub-divisional Store',
    status: 'en_route',
    etaMins: 280,
    cargo: {
      name: 'Cement bags & Corrugated Roofing sheets',
      category: 'Construction Materials',
      weightTons: 16.0,
      priority: 'NORMAL',
      deliveryId: 'del_006',
      temperatureSensitive: false
    },
    fuelLevelPct: 70,
    lastPing: '2026-08-27T20:47:00Z',
    routeHealthAtLocation: 68
  }
];

export const SEED_DELIVERIES: EssentialDelivery[] = [
  {
    id: 'del_001',
    trackingCode: 'NER-CRIT-2026-0891',
    cargoName: 'Liquid Medical Oxygen (LMO 12,000 Liters)',
    category: 'Oxygen Cylinders',
    priorityLevel: 'CRITICAL',
    vehicleId: 'veh_oxy_01',
    vehicleReg: 'AS-01-GC-9012',
    origin: 'Guwahati Oxygen Refill Plant',
    destinationFacility: 'Silchar Medical College & Hospital (SMCH)',
    destinationDistrict: 'Cachar',
    state: 'Assam',
    status: 'rerouted',
    temperatureSensitive: true,
    allocatedCorridorId: 'rt_alt_gwh_haflong_sil',
    allocatedCorridorName: 'Guwahati - Nagaon - Lumding - Haflong - Silchar Bypass',
    dispatchTime: '2026-08-27T14:00:00Z',
    estArrival: '2026-08-28T04:30:00Z',
    notes: 'Rerouted away from blocked Sonapur pass (NH-6) to ensure continuous oxygen flow to ICU.',
    reliefConsignee: 'Dr. A. K. Bhowmick, Supt. SMCH (+91 94350-99881)'
  },
  {
    id: 'del_002',
    trackingCode: 'NER-CRIT-2026-0892',
    cargoName: 'Anti-Venom, Blood Plasma & Emergency Vaccines',
    category: 'Medicines',
    priorityLevel: 'CRITICAL',
    vehicleId: 'veh_med_02',
    vehicleReg: 'ML-05-AB-3341',
    origin: 'Guwahati Central Drug Store',
    destinationFacility: 'Govt Medical College Hospital, Agartala',
    destinationDistrict: 'West Tripura',
    state: 'Tripura',
    status: 'in_transit',
    temperatureSensitive: true,
    allocatedCorridorId: 'rt_alt_gwh_haflong_sil',
    allocatedCorridorName: 'Guwahati - Nagaon - Lumding - Haflong - Silchar Bypass',
    dispatchTime: '2026-08-27T15:30:00Z',
    estArrival: '2026-08-28T02:00:00Z',
    notes: 'Continuous cold-chain temperature telemetry active (target 2°C - 8°C).',
    reliefConsignee: 'Tripura State Health Directorate'
  },
  {
    id: 'del_003',
    trackingCode: 'NER-HIGH-2026-0744',
    cargoName: 'Emergency Rice, Pulses & High-Calorie Disaster Ration Kits',
    category: 'Disaster Relief Food',
    priorityLevel: 'HIGH',
    vehicleId: 'veh_food_03',
    vehicleReg: 'SK-01-D-5182',
    origin: 'Siliguri Food Corporation Depot',
    destinationFacility: 'STNM Multi-Speciality Hospital Relief Camp, Gangtok',
    destinationDistrict: 'East Sikkim',
    state: 'Sikkim',
    status: 'in_transit',
    temperatureSensitive: false,
    allocatedCorridorId: 'rt_alt_slg_lava_gtk',
    allocatedCorridorName: 'Siliguri - Gorubathan - Lava - Pedong Bypass',
    dispatchTime: '2026-08-27T16:00:00Z',
    estArrival: '2026-08-27T23:00:00Z',
    notes: 'Dispatched via Lava bypass due to total washout of NH-10 at 29th Mile.',
    reliefConsignee: 'District Magistrate Office, Gangtok'
  },
  {
    id: 'del_004',
    trackingCode: 'NER-HIGH-2026-0745',
    cargoName: 'Purified Potable Drinking Water (10,000 Liters)',
    category: 'Drinking Water',
    priorityLevel: 'HIGH',
    vehicleId: 'veh_wat_04',
    vehicleReg: 'NL-07-C-7210',
    origin: 'Dimapur Municipal Water Plant',
    destinationFacility: 'Imphal RIMS Relief Center',
    destinationDistrict: 'Imphal West',
    state: 'Manipur',
    status: 'delayed',
    temperatureSensitive: false,
    allocatedCorridorId: 'rt_nh29_dim_kma_imp',
    allocatedCorridorName: 'Dimapur - Kohima - Senapati - Imphal Corridor (NH-29)',
    dispatchTime: '2026-08-27T12:00:00Z',
    estArrival: '2026-08-28T00:30:00Z',
    notes: 'Held at Kohima checkpost for convoy clearance.',
    reliefConsignee: 'Disaster Management Cell, Imphal'
  },
  {
    id: 'del_005',
    trackingCode: 'NER-HIGH-2026-0746',
    cargoName: 'Tarpaulins, Waterproof Tents & Solar Lanterns',
    category: 'Emergency Shelter Kits',
    priorityLevel: 'HIGH',
    vehicleId: 'veh_she_05',
    vehicleReg: 'AR-01-T-1904',
    origin: 'Itanagar Disaster Warehouse',
    destinationFacility: 'Pasighat Flood Shelter #2',
    destinationDistrict: 'East Siang',
    state: 'Arunachal Pradesh',
    status: 'in_transit',
    temperatureSensitive: false,
    allocatedCorridorId: 'rt_nh13_ita_zir_pas',
    allocatedCorridorName: 'Trans-Arunachal Highway (NH-13)',
    dispatchTime: '2026-08-27T17:00:00Z',
    estArrival: '2026-08-28T03:00:00Z',
    notes: 'Pre-positioned for expected Siang river surge.',
    reliefConsignee: 'ADC Pasighat Relief Officer'
  },
  {
    id: 'del_006',
    trackingCode: 'NER-NORM-2026-0410',
    cargoName: 'Cement bags & Corrugated Roofing sheets',
    category: 'Construction Materials',
    priorityLevel: 'NORMAL',
    vehicleId: 'veh_gen_06',
    vehicleReg: 'AS-11-BC-6721',
    origin: 'Guwahati Industrial Estate',
    destinationFacility: 'Dibrugarh Sub-divisional Store',
    destinationDistrict: 'Dibrugarh',
    state: 'Assam',
    status: 'in_transit',
    temperatureSensitive: false,
    allocatedCorridorId: 'rt_nh27_gwh_dib',
    allocatedCorridorName: 'Guwahati - Kaziranga - Jorhat - Dibrugarh Highway (NH-27)',
    dispatchTime: '2026-08-27T13:30:00Z',
    estArrival: '2026-08-28T01:00:00Z',
    reliefConsignee: 'PWD Infrastructure Division, Dibrugarh'
  }
];

export const SEED_INCIDENTS: FieldIncidentReport[] = [
  {
    id: 'inc_001',
    incidentType: 'Landslide',
    severity: 'Critical / Impassable',
    roadStatus: 'Completely Blocked',
    description: 'Massive slope failure triggered by 180mm continuous rainfall. Debris covering 80 meters of roadway at 29th Mile.',
    lat: 27.0580,
    lng: 88.4350,
    locationName: '29th Mile, Teesta Valley (NH-10)',
    district: 'Kalimpong / Rangpo border',
    state: 'Sikkim / West Bengal border',
    corridorCode: 'NH-10',
    photoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
    reportedById: 'usr_field_off_01',
    reportedByName: 'Inspector Lobsang Dorjee',
    reportedByRole: 'Field Officer',
    verifiedByAdmin: true,
    syncedFromOffline: false,
    createdAt: '2026-08-27T18:45:00Z'
  },
  {
    id: 'inc_002',
    incidentType: 'Landslide',
    severity: 'Severe',
    roadStatus: 'Single Lane Only',
    description: 'Mudslide and loose boulders near Sonapur tunnel entrance. Heavy vehicles restricted to alternating single-lane escort.',
    lat: 25.1320,
    lng: 92.3680,
    locationName: 'Sonapur Tunnel Pass (NH-6)',
    district: 'East Jaintia Hills',
    state: 'Meghalaya',
    corridorCode: 'NH-6',
    photoUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
    reportedById: 'usr_field_off_01',
    reportedByName: 'Inspector Lobsang Dorjee',
    reportedByRole: 'Field Officer',
    verifiedByAdmin: true,
    syncedFromOffline: true,
    createdAt: '2026-08-27T17:20:00Z'
  },
  {
    id: 'inc_003',
    incidentType: 'Flood',
    severity: 'Moderate',
    roadStatus: 'Light Vehicles Only',
    description: 'Brahmaputra backflow submerging low-lying culvert near Kaziranga Range. Water depth 1.2 feet over road.',
    lat: 26.5850,
    lng: 93.4120,
    locationName: 'Kaziranga Southern Culvert (NH-27)',
    district: 'Golaghat',
    state: 'Assam',
    corridorCode: 'NH-27',
    photoUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=600&q=80',
    reportedById: 'usr_field_off_01',
    reportedByName: 'Sub-Inspector B. Teron',
    reportedByRole: 'Field Officer',
    verifiedByAdmin: true,
    syncedFromOffline: false,
    createdAt: '2026-08-27T16:10:00Z'
  },
  {
    id: 'inc_004',
    incidentType: 'Sinking Roadbed',
    severity: 'Moderate',
    roadStatus: 'Single Lane Only',
    description: 'Pavement subsidence of 45cm along hill shoulder near Kohima bypass. Weight limit restricted to 12 Tons.',
    lat: 25.6701,
    lng: 94.1077,
    locationName: 'Kohima North Slope (NH-29)',
    district: 'Kohima',
    state: 'Nagaland',
    corridorCode: 'NH-29',
    reportedById: 'usr_field_off_01',
    reportedByName: 'Officer K. Lotha',
    reportedByRole: 'Field Officer',
    verifiedByAdmin: false,
    syncedFromOffline: true,
    createdAt: '2026-08-27T19:00:00Z'
  }
];

export const SEED_PREDICTIONS: AiRiskPrediction[] = [
  {
    id: 'pred_001',
    routeId: 'rt_nh10_slg_gtk',
    routeName: 'Siliguri - Sevoke - Teesta - Gangtok Lifeline (NH-10)',
    corridorCode: 'NH-10',
    district: 'Kalimpong & East Sikkim',
    state: 'Sikkim / WB',
    landslideProb: 94.8,
    floodProb: 86.2,
    roadDisruptionProb: 98.4,
    expectedDelayMins: 240,
    confidenceScore: 92.5,
    primaryContributingFactor: 'Soil saturation > 91% + steep slope + 195mm rainfall',
    forecastHorizon: 'Next 24h',
    isDemoData: true,
    soilMoistureSaturationPct: 94.2,
    recentRainfallMm: 195.4,
    terrainSlopeDeg: 46.5,
    historicalDisruptionCount: 28,
    explainability: [
      { factor: 'Continuous Monsoon Rainfall', impact: 'critical', weightPct: 38, description: '195mm rainfall exceeded the 120mm flash hazard threshold.' },
      { factor: 'Terrain Slope & Geo-Instability', impact: 'critical', weightPct: 32, description: 'Steep phyllite rock bedding susceptible to planar slip.' },
      { factor: 'River Teesta Toe Erosion', impact: 'high', weightPct: 20, description: 'Rising river hydrograph undermining highway foundation embankment.' },
      { factor: 'Historical Frequency', impact: 'moderate', weightPct: 10, description: '28 major blockages recorded in same kilometer section over past 5 seasons.' }
    ],
    generatedAt: '2026-08-27T20:00:00Z'
  },
  {
    id: 'pred_002',
    routeId: 'rt_nh6_gwh_sil',
    routeName: 'Guwahati - Shillong - Silchar Corridor (NH-6)',
    corridorCode: 'NH-6',
    district: 'East Jaintia Hills & Cachar',
    state: 'Meghalaya / Assam',
    landslideProb: 82.1,
    floodProb: 59.4,
    roadDisruptionProb: 85.0,
    expectedDelayMins: 165,
    confidenceScore: 89.0,
    primaryContributingFactor: 'Heavy precipitation in Jowai-Sonapur mountain belt',
    forecastHorizon: 'Next 24h',
    isDemoData: true,
    soilMoistureSaturationPct: 86.0,
    recentRainfallMm: 142.0,
    terrainSlopeDeg: 38.0,
    historicalDisruptionCount: 19,
    explainability: [
      { factor: 'High Soil Moisture Saturation', impact: 'critical', weightPct: 35, description: '86% saturation diminishes shear strength along limestone cuts.' },
      { factor: 'Heavy Heavy Downpour', impact: 'high', weightPct: 30, description: '142mm rainfall within 18 hours.' },
      { factor: 'Heavy Truck Surcharge', impact: 'moderate', weightPct: 20, description: 'High axle loads aggravating shoulder stability.' },
      { factor: 'Drainage Choking', impact: 'low', weightPct: 15, description: 'Debris choking hillside catchwater drains.' }
    ],
    generatedAt: '2026-08-27T20:00:00Z'
  },
  {
    id: 'pred_003',
    routeId: 'rt_nh27_gwh_dib',
    routeName: 'Guwahati - Kaziranga - Jorhat - Dibrugarh Highway (NH-27)',
    corridorCode: 'NH-27',
    district: 'Nagaon & Golaghat',
    state: 'Assam',
    landslideProb: 12.0,
    floodProb: 74.5,
    roadDisruptionProb: 68.0,
    expectedDelayMins: 70,
    confidenceScore: 91.2,
    primaryContributingFactor: 'Brahmaputra Basin river stage 0.8m above danger level',
    forecastHorizon: 'Next 24h',
    isDemoData: true,
    soilMoistureSaturationPct: 78.0,
    recentRainfallMm: 85.0,
    terrainSlopeDeg: 4.2,
    historicalDisruptionCount: 14,
    explainability: [
      { factor: 'River Hydrograph Inundation', impact: 'critical', weightPct: 45, description: 'Brahmaputra tributary overtopping low-bank highway sections.' },
      { factor: 'Animal Corridor Speed Restrictions', impact: 'high', weightPct: 30, description: 'Speed regulated to 40km/h for wildlife safety in Kaziranga belt.' },
      { factor: 'Pothole & Pavement Submergence', impact: 'moderate', weightPct: 25, description: 'Weakened sub-base under submerged conditions.' }
    ],
    generatedAt: '2026-08-27T20:00:00Z'
  },
  {
    id: 'pred_004',
    routeId: 'rt_nh29_dim_kma_imp',
    routeName: 'Dimapur - Kohima - Senapati - Imphal Corridor (NH-29)',
    corridorCode: 'NH-29',
    district: 'Kohima & Senapati',
    state: 'Nagaland / Manipur',
    landslideProb: 66.4,
    floodProb: 28.0,
    roadDisruptionProb: 64.0,
    expectedDelayMins: 90,
    confidenceScore: 87.8,
    primaryContributingFactor: 'Fragile shale hill cutting + continuous drizzle',
    forecastHorizon: 'Next 24h',
    isDemoData: true,
    soilMoistureSaturationPct: 74.5,
    recentRainfallMm: 68.0,
    terrainSlopeDeg: 41.0,
    historicalDisruptionCount: 22,
    explainability: [
      { factor: 'Fragile Shale Stratigraphy', impact: 'high', weightPct: 40, description: 'Disintegrated shale fractures easily upon water ingress.' },
      { factor: 'Shoulder Creep', impact: 'moderate', weightPct: 35, description: 'Slow downslope soil creep displacing barrier railings.' },
      { factor: 'Single-Lane Bottle-necks', impact: 'moderate', weightPct: 25, description: 'Constricted passage causing convoy queues.' }
    ],
    generatedAt: '2026-08-27T20:00:00Z'
  }
];

export const SEED_ALERTS: SystemAlert[] = [
  {
    id: 'alt_001',
    alertType: 'Road Blocked',
    severity: 'CRITICAL',
    title: 'NH-10 (Sikkim Lifeline) Completely Closed at 29th Mile',
    message: 'Massive landslide and road collapse. All heavy goods vehicles rerouted via Gorubathan-Lava-Pedong Bypass.',
    affectedRouteId: 'rt_nh10_slg_gtk',
    affectedRouteName: 'Siliguri - Gangtok Lifeline (NH-10)',
    affectedDistrict: 'Kalimpong / East Sikkim',
    state: 'Sikkim / WB',
    isActive: true,
    acknowledged: false,
    createdAt: '2026-08-27T18:50:00Z'
  },
  {
    id: 'alt_002',
    alertType: 'High Landslide Risk',
    severity: 'CRITICAL',
    title: 'NH-6 Sonapur Pass Landslide Warning - Oxygen Convoys Rerouted',
    message: 'AI Model Disruption Probability 85%. Medical oxygen tankers instructed to take Haflong Hill bypass.',
    affectedRouteId: 'rt_nh6_gwh_sil',
    affectedRouteName: 'Guwahati - Shillong - Silchar Corridor (NH-6)',
    affectedDistrict: 'East Jaintia Hills',
    state: 'Meghalaya',
    isActive: true,
    acknowledged: true,
    createdAt: '2026-08-27T19:05:00Z'
  },
  {
    id: 'alt_003',
    alertType: 'Flood Surge',
    severity: 'WARNING',
    title: 'Kaziranga Stretch (NH-27) Waterlogging Advisory',
    message: 'Water level crossing culverts. Speed restricted to 30km/h for all essential supply trucks.',
    affectedRouteId: 'rt_nh27_gwh_dib',
    affectedRouteName: 'Guwahati - Dibrugarh Highway (NH-27)',
    affectedDistrict: 'Golaghat',
    state: 'Assam',
    isActive: true,
    acknowledged: false,
    createdAt: '2026-08-27T17:30:00Z'
  },
  {
    id: 'alt_004',
    alertType: 'Critical Supply Delay',
    severity: 'WARNING',
    title: 'Water Tanker (NL-07-C-7210) Held at Kohima Checkpost',
    message: 'High priority drinking water transport delayed due to narrow single-lane clearance.',
    affectedRouteId: 'rt_nh29_dim_kma_imp',
    affectedRouteName: 'Dimapur - Kohima - Senapati - Imphal Corridor (NH-29)',
    affectedDistrict: 'Kohima',
    state: 'Nagaland',
    isActive: true,
    acknowledged: false,
    createdAt: '2026-08-27T19:40:00Z'
  }
];

export const SEED_RELIEF_LOCATIONS: ReliefLocation[] = [
  {
    id: 'rel_001',
    name: 'Silchar Medical College & Hospital (SMCH)',
    type: 'Hospital / Medical Hub',
    district: 'Cachar',
    state: 'Assam',
    lat: 24.8120,
    lng: 92.7960,
    capacityPersons: 850,
    currentOccupancy: 790,
    medicalSuppliesStockPct: 48,
    foodWaterStockPct: 82,
    oxygenCylindersAvailable: 18,
    contactOfficer: 'Dr. A. K. Bhowmick',
    contactPhone: '+91 94350-99881',
    status: 'Critical Shortage'
  },
  {
    id: 'rel_002',
    name: 'STNM Multi-Speciality Hospital',
    type: 'Hospital / Medical Hub',
    district: 'East Sikkim (Gangtok)',
    state: 'Sikkim',
    lat: 27.3220,
    lng: 88.6120,
    capacityPersons: 1000,
    currentOccupancy: 640,
    medicalSuppliesStockPct: 62,
    foodWaterStockPct: 54,
    oxygenCylindersAvailable: 42,
    contactOfficer: 'Dr. Pemba Lepcha',
    contactPhone: '+91 98320-11223',
    status: 'Operational'
  },
  {
    id: 'rel_003',
    name: 'Jiribam State Disaster Relief Camp #1',
    type: 'State Relief Camp',
    district: 'Jiribam',
    state: 'Manipur',
    lat: 24.8020,
    lng: 93.1200,
    capacityPersons: 1500,
    currentOccupancy: 1240,
    medicalSuppliesStockPct: 40,
    foodWaterStockPct: 35,
    oxygenCylindersAvailable: 8,
    contactOfficer: 'H. Singh (SDM)',
    contactPhone: '+91 98621-33890',
    status: 'Critical Shortage'
  },
  {
    id: 'rel_004',
    name: 'Rangpo Air-Drop & Helipad Ground',
    type: 'Helipad / Air-Drop Point',
    district: 'Pakyong',
    state: 'Sikkim',
    lat: 27.1760,
    lng: 88.5140,
    capacityPersons: 300,
    currentOccupancy: 80,
    medicalSuppliesStockPct: 90,
    foodWaterStockPct: 88,
    oxygenCylindersAvailable: 60,
    contactOfficer: 'Wg Cdr S. Sharma',
    contactPhone: '+91 94340-77112',
    status: 'Operational'
  },
  {
    id: 'rel_005',
    name: 'Guwahati Regional Disaster Supply Depot',
    type: 'Food Supply Depot',
    district: 'Kamrup Metropolitan',
    state: 'Assam',
    lat: 26.1445,
    lng: 91.7362,
    capacityPersons: 5000,
    currentOccupancy: 1100,
    medicalSuppliesStockPct: 98,
    foodWaterStockPct: 96,
    oxygenCylindersAvailable: 240,
    contactOfficer: 'Central Depot Commander',
    contactPhone: '+91 94351-00021',
    status: 'Operational'
  },
  {
    id: 'rel_006',
    name: 'Naga Hospital Authority Kohima (NHAK)',
    type: 'Hospital / Medical Hub',
    district: 'Kohima',
    state: 'Nagaland',
    lat: 25.6720,
    lng: 94.1120,
    capacityPersons: 650,
    currentOccupancy: 520,
    medicalSuppliesStockPct: 58,
    foodWaterStockPct: 70,
    oxygenCylindersAvailable: 28,
    contactOfficer: 'Dr. Kevichusa Angami',
    contactPhone: '+91 94020-44119',
    status: 'Operational'
  },
  {
    id: 'rel_007',
    name: 'Regional Institute of Medical Sciences (RIMS)',
    type: 'Hospital / Medical Hub',
    district: 'Imphal West',
    state: 'Manipur',
    lat: 24.8190,
    lng: 93.9210,
    capacityPersons: 1200,
    currentOccupancy: 1120,
    medicalSuppliesStockPct: 45,
    foodWaterStockPct: 60,
    oxygenCylindersAvailable: 15,
    contactOfficer: 'Dr. L. Tomba Singh',
    contactPhone: '+91 98620-88771',
    status: 'Critical Shortage'
  },
  {
    id: 'rel_008',
    name: 'Pasighat Flood Emergency Shelter #2',
    type: 'State Relief Camp',
    district: 'East Siang',
    state: 'Arunachal Pradesh',
    lat: 28.0660,
    lng: 95.3260,
    capacityPersons: 900,
    currentOccupancy: 680,
    medicalSuppliesStockPct: 75,
    foodWaterStockPct: 80,
    oxygenCylindersAvailable: 22,
    contactOfficer: 'ADC T. Dai',
    contactPhone: '+91 94360-11223',
    status: 'Operational'
  },
  {
    id: 'rel_009',
    name: 'NEIGRIHMS Multi-Speciality Institute',
    type: 'Hospital / Medical Hub',
    district: 'East Khasi Hills (Shillong)',
    state: 'Meghalaya',
    lat: 25.5940,
    lng: 91.9420,
    capacityPersons: 1100,
    currentOccupancy: 810,
    medicalSuppliesStockPct: 88,
    foodWaterStockPct: 92,
    oxygenCylindersAvailable: 110,
    contactOfficer: 'Dr. P. Lyngdoh',
    contactPhone: '+91 98630-99001',
    status: 'Operational'
  }
];

export const INITIAL_DISASTER_STATE: DisasterModeState = {
  isActivated: false,
  declaredBy: 'State Disaster Management Authority & North Eastern Council',
  declarationTimestamp: null,
  severityLevel: 'LEVEL 2: DISTRICT EMERGENCY',
  affectedDistricts: [
    'Kalimpong (Sikkim Border)',
    'East Sikkim (Gangtok)',
    'East Jaintia Hills (Meghalaya)',
    'Cachar (Barak Valley, Assam)',
    'Golaghat (Kaziranga Basin, Assam)',
    'Kohima (Nagaland)',
    'Jiribam (Manipur)'
  ],
  emergencyGreenCorridors: [
    'Guwahati - Nagaon - Lumding - Haflong - Silchar Bypass (NH-27/54)',
    'Siliguri - Gorubathan - Lava - Pedong Bypass (Gangtok Access)',
    'Silchar - Jiribam - Noney - Imphal Lifeline (NH-37)'
  ],
  blockedCorridorsCount: 1,
  activeIncidentsCount: 4,
  criticalSupplyDeliveriesInTransit: 2,
  isolatedReliefCampsCount: 2,
  situationBrief: 'Monsoon weather system causing active landslides on NH-10 (Sikkim) and NH-6 (Sonapur pass). Emergency protocols active for medical oxygen and drug convoys.'
};

export const SEED_DISASTER_STATE = INITIAL_DISASTER_STATE;

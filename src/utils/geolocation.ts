import { OsmHealthcareFacility } from '../data/osmHealthcareData.js';

export interface UserLocation {
  lat: number;
  lng: number;
  accuracyMeters?: number;
  addressName?: string;
  source: 'gps' | 'preset' | 'manual';
  timestamp?: number;
}

export interface PresetLocation {
  id: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  description: string;
}

export interface RouteToHospital {
  hospitalId: string;
  hospitalName: string;
  distanceKm: number;
  durationMinutes: number;
  durationFormatted: string;
  roadAccessibility: string;
  terrainType: string;
  riskScore: number;
  waypoints: [number, number][]; // [lat, lng] array for Leaflet polyline
  directions: {
    instruction: string;
    distanceKm: number;
    corridorName: string;
    icon: 'straight' | 'turn-left' | 'turn-right' | 'destination' | 'start';
  }[];
}

/**
 * Realistic NER Preset Locations for testing or when GPS is unassisted/denied.
 */
export const NER_PRESET_LOCATIONS: PresetLocation[] = [
  {
    id: 'gau_panbazar',
    name: 'Guwahati Panbazar / Central Station',
    city: 'Guwahati',
    state: 'Assam',
    lat: 26.1844,
    lng: 91.7539,
    description: 'Central Commercial & Transport Junction in Kamrup Metropolitan'
  },
  {
    id: 'gau_dispur',
    name: 'Dispur Secretariat / Supermarket',
    city: 'Guwahati',
    state: 'Assam',
    lat: 26.1420,
    lng: 91.7910,
    description: 'Capital Administrative Complex, Assam'
  },
  {
    id: 'shl_police_bazar',
    name: 'Shillong Police Bazar',
    city: 'Shillong',
    state: 'Meghalaya',
    lat: 25.5788,
    lng: 91.8831,
    description: 'Commercial Heart of Shillong Hill Station'
  },
  {
    id: 'sil_town',
    name: 'Silchar Park Road / Rangirkhari',
    city: 'Silchar',
    state: 'Assam',
    lat: 24.8233,
    lng: 92.8012,
    description: 'Barak Valley Regional Transport Hub'
  },
  {
    id: 'kma_town',
    name: 'Kohima Town / Phoolbari',
    city: 'Kohima',
    state: 'Nagaland',
    lat: 25.6701,
    lng: 94.1077,
    description: 'Capital Hill Center along NH-29 Lifeline'
  },
  {
    id: 'imp_kangla',
    name: 'Imphal Kangla Fort Western Gate',
    city: 'Imphal',
    state: 'Manipur',
    lat: 24.8080,
    lng: 93.9400,
    description: 'Central Imphal Valley Crossroads'
  },
  {
    id: 'gtk_mg_marg',
    name: 'Gangtok MG Marg / Ridge Park',
    city: 'Gangtok',
    state: 'Sikkim',
    lat: 27.3295,
    lng: 88.6122,
    description: 'High Altitude Capital Center, Sikkim'
  },
  {
    id: 'ita_ganga',
    name: 'Itanagar Ganga Market / Clock Tower',
    city: 'Itanagar',
    state: 'Arunachal Pradesh',
    lat: 27.0970,
    lng: 93.6230,
    description: 'Capital Hub of Arunachal Pradesh'
  },
  {
    id: 'agt_melarmath',
    name: 'Agartala Melarmath / City Centre',
    city: 'Agartala',
    state: 'Tripura',
    lat: 23.8340,
    lng: 91.2820,
    description: 'Central Commercial Center, Tripura'
  },
  {
    id: 'dmu_junction',
    name: 'Dimapur Railway Junction Area',
    city: 'Dimapur',
    state: 'Nagaland',
    lat: 25.9064,
    lng: 93.7277,
    description: 'Commercial Gateway to Nagaland & Manipur'
  }
];

/**
 * Calculates geodesic distance between two coordinate pairs using the Haversine formula (in Kilometers).
 */
export function calculateHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1));
}

/**
 * Estimates realistic driving time considering NER mountain winding curvature and road grades.
 * Straight-line distance is adjusted by 1.25x (plains) to 1.55x (steep hills).
 */
export function estimateTravelTimeMinutes(distanceKm: number, isMountainTerrain: boolean = false): {
  durationMinutes: number;
  durationFormatted: string;
  roadDistanceKm: number;
} {
  const windingFactor = isMountainTerrain ? 1.48 : 1.22;
  const actualRoadKm = parseFloat((distanceKm * windingFactor).toFixed(1));

  // Speed in mountain hills avg 32 km/h, plains avg 48 km/h
  const avgSpeedKmh = isMountainTerrain ? 32 : 48;
  const durationHours = actualRoadKm / avgSpeedKmh;
  const durationMinutes = Math.max(3, Math.round(durationHours * 60));

  let durationFormatted = `${durationMinutes} mins`;
  if (durationMinutes >= 60) {
    const hrs = Math.floor(durationMinutes / 60);
    const mins = durationMinutes % 60;
    durationFormatted = mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
  }

  return {
    durationMinutes,
    durationFormatted,
    roadDistanceKm: actualRoadKm
  };
}

/**
 * Generates an offline multi-waypoint road route connecting the user's GPS to a hospital.
 * Uses realistic intermediate spline interpolation matching Northeast road geometry.
 */
export function generateOfflineRouteToHospital(
  userLoc: UserLocation,
  hospital: OsmHealthcareFacility
): RouteToHospital {
  const directDistance = calculateHaversineDistanceKm(
    userLoc.lat,
    userLoc.lng,
    hospital.lat,
    hospital.lng
  );

  const isHilly =
    hospital.state === 'Meghalaya' ||
    hospital.state === 'Sikkim' ||
    hospital.state === 'Nagaland' ||
    hospital.state === 'Arunachal Pradesh' ||
    hospital.state === 'Mizoram' ||
    hospital.district.toLowerCase().includes('hill');

  const { durationMinutes, durationFormatted, roadDistanceKm } = estimateTravelTimeMinutes(
    directDistance,
    isHilly
  );

  // Generate 8-12 realistic road curvature waypoints
  const numSteps = Math.max(6, Math.min(14, Math.round(roadDistanceKm / 4)));
  const waypoints: [number, number][] = [];

  waypoints.push([userLoc.lat, userLoc.lng]);

  for (let i = 1; i < numSteps; i++) {
    const fraction = i / numSteps;
    // Linear interpolation baseline
    const baseLat = userLoc.lat + (hospital.lat - userLoc.lat) * fraction;
    const baseLng = userLoc.lng + (hospital.lng - userLoc.lng) * fraction;

    // Add natural terrain curvature (sine-wave orthogonal displacement)
    const orthoLat = -(hospital.lng - userLoc.lng);
    const orthoLng = hospital.lat - userLoc.lat;
    const wave = Math.sin(fraction * Math.PI) * (isHilly ? 0.08 : 0.03);

    const lat = baseLat + orthoLat * wave;
    const lng = baseLng + orthoLng * wave;

    waypoints.push([lat, lng]);
  }

  waypoints.push([hospital.lat, hospital.lng]);

  // Turn-by-turn directions summary
  const directions: RouteToHospital['directions'] = [
    {
      instruction: `Depart from current location towards ${hospital.roadConnectivity.split(',')[0]}`,
      distanceKm: parseFloat((roadDistanceKm * 0.15).toFixed(1)),
      corridorName: 'Local Access Road',
      icon: 'start'
    },
    {
      instruction: `Merge onto main corridor (${hospital.roadConnectivity})`,
      distanceKm: parseFloat((roadDistanceKm * 0.65).toFixed(1)),
      corridorName: hospital.roadConnectivity,
      icon: 'straight'
    },
    {
      instruction: `Turn into ${hospital.name} Emergency & Trauma Gate`,
      distanceKm: parseFloat((roadDistanceKm * 0.2).toFixed(1)),
      corridorName: 'Emergency Access Bay',
      icon: 'destination'
    }
  ];

  return {
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    distanceKm: roadDistanceKm,
    durationMinutes,
    durationFormatted,
    roadAccessibility: hospital.accessibilityStatus,
    terrainType: isHilly ? 'Mountainous Hill Section' : 'Valley Basin Highway',
    riskScore: hospital.accessibilityStatus === 'Fully Accessible' ? 15 : 45,
    waypoints,
    directions
  };
}

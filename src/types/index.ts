export type UserRole = 'gov_admin' | 'field_officer' | 'logistics_operator';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation: string;
  district: string;
  state: string;
  badgeNumber: string;
  department: string;
}

export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'NORMAL';

export type CargoCategory = 
  | 'Medicines'
  | 'Blood & Plasma'
  | 'Oxygen Cylinders'
  | 'Disaster Relief Food'
  | 'Drinking Water'
  | 'Emergency Shelter Kits'
  | 'Agricultural Supplies'
  | 'Construction Materials'
  | 'General Commercial';

export type RouteStatus = 'open' | 'caution' | 'high_risk' | 'blocked';

export interface RouteFactors {
  rainfallRisk: number;       // 0-100 (weight: 0.20)
  floodRisk: number;          // 0-100 (weight: 0.20)
  landslideRisk: number;      // 0-100 (weight: 0.25)
  roadCondition: number;      // 0-100 (weight: 0.15 - physical degradation)
  traffic: number;            // 0-100 (weight: 0.05)
  historicalIncidents: number;// 0-100 (weight: 0.10)
  fieldVerification: number;  // 0-100 (weight: 0.05 - recency & confidence)
  currentAccessibility: number; // 0-100 (effective passability)
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface RouteWaypoint extends LatLng {
  name?: string;
  elevationMeters?: number;
  segmentRisk?: 'safe' | 'caution' | 'danger';
}

export interface HighwayRoute {
  id: string;
  name: string;
  corridorCode: string;
  state: string;
  originCity: string;
  destinationCity: string;
  originCoords: LatLng;
  destCoords: LatLng;
  waypoints: [number, number][]; // Leaflet polyline format [lat, lng]
  distanceKm: number;
  typicalDurationMins: number;
  currentDurationMins: number;
  status: RouteStatus;
  healthScore: number;          // 0 to 100
  factors: RouteFactors;
  lastInspectedAt: string;
  terrainType: 'Mountainous Hills' | 'River Valley Basin' | 'Plateau Pass' | 'Dense Forest Corridor';
  criticalSupplyUsable: boolean;
  alternativeRouteIds: string[];
  blockageReason?: string;
}

export type VehicleStatus = 'en_route' | 'delayed' | 'rerouted' | 'stopped' | 'delivered';

export interface TrackedVehicle {
  id: string;
  registrationNumber: string;
  vehicleType: 'Heavy Tanker' | 'Refrigerated Medical Truck' | 'Relief Supply Convoy' | 'All-Terrain 4x4 Truck' | 'Flatbed Carrier';
  driverName: string;
  driverPhone: string;
  currentLat: number;
  currentLng: number;
  speedKmh: number;
  heading: number;
  routeId: string;
  routeName: string;
  origin: string;
  destination: string;
  status: VehicleStatus;
  etaMins: number;
  cargo: {
    name: string;
    category: CargoCategory;
    weightTons: number;
    priority: PriorityLevel;
    deliveryId: string;
    temperatureSensitive?: boolean;
    temperatureCelsius?: number;
  };
  fuelLevelPct: number;
  lastPing: string;
  routeHealthAtLocation: number;
}

export type DeliveryStatus = 'dispatched' | 'in_transit' | 'delayed' | 'rerouted' | 'arrived';

export interface EssentialDelivery {
  id: string;
  trackingCode: string;
  cargoName: string;
  category: CargoCategory;
  priorityLevel: PriorityLevel;
  vehicleId: string;
  vehicleReg: string;
  origin: string;
  destinationFacility: string;
  destinationDistrict: string;
  state: string;
  status: DeliveryStatus;
  temperatureSensitive: boolean;
  allocatedCorridorId: string;
  allocatedCorridorName: string;
  dispatchTime: string;
  estArrival: string;
  notes?: string;
  reliefConsignee: string;
}

export type IncidentType = 
  | 'Landslide'
  | 'Flood'
  | 'Road Damage'
  | 'Bridge Damage'
  | 'Traffic Blockage'
  | 'Heavy Rainfall'
  | 'Sinking Roadbed'
  | 'Other';

export type IncidentSeverity = 'Low' | 'Moderate' | 'Severe' | 'Critical / Impassable';
export type RoadStatusImpact = 'Passable' | 'Single Lane Only' | 'Light Vehicles Only' | 'Completely Blocked';

export interface FieldIncidentReport {
  id: string;
  clientId?: string;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  roadStatus: RoadStatusImpact;
  description: string;
  lat: number;
  lng: number;
  locationName: string;
  district: string;
  state: string;
  corridorCode?: string;
  photoUrl?: string;
  reportedById: string;
  reportedByName: string;
  reportedByRole: string;
  verifiedByAdmin: boolean;
  syncedFromOffline: boolean;
  createdAt: string;
  resolvedAt?: string;
}

export interface AiRiskPrediction {
  id: string;
  routeId: string;
  routeName: string;
  corridorCode: string;
  district: string;
  state: string;
  landslideProb: number;      // 0-100%
  floodProb: number;          // 0-100%
  roadDisruptionProb: number; // 0-100%
  expectedDelayMins: number;
  confidenceScore: number;    // e.g. 89.5%
  primaryContributingFactor: string;
  forecastHorizon: 'Next 6h' | 'Next 24h' | 'Next 48h';
  isDemoData: boolean;
  soilMoistureSaturationPct: number;
  recentRainfallMm: number;
  terrainSlopeDeg: number;
  historicalDisruptionCount: number;
  explainability: {
    factor: string;
    impact: 'critical' | 'high' | 'moderate' | 'low';
    weightPct: number;
    description: string;
  }[];
  generatedAt: string;
}

export interface AiRouteRecommendation {
  sourceRouteId: string;
  sourceRouteName: string;
  sourceRiskPct: number;
  sourceDurationMins: number;
  sourceHealthScore: number;
  
  recommendedRouteId: string;
  recommendedRouteName: string;
  recommendedRiskPct: number;
  recommendedDurationMins: number;
  recommendedHealthScore: number;
  
  timeDifferenceMins: number;
  riskReductionPct: number;
  recommendationTitle: string;
  reasons: string[];
  explainabilityFactors: {
    factor: string;
    benefit: string;
    impactScore: number; // -100 to +100
  }[];
  priorityConsideration: string;
}

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'ADVISORY';

export interface SystemAlert {
  id: string;
  alertType: 
    | 'Road Blocked'
    | 'High Landslide Risk'
    | 'Flood Surge'
    | 'Critical Supply Delay'
    | 'Vehicle Stoppage'
    | 'Disaster Mode Triggered'
    | 'Region Inaccessible';
  severity: AlertSeverity;
  title: string;
  message: string;
  affectedRouteId?: string;
  affectedRouteName?: string;
  affectedDistrict?: string;
  state?: string;
  isActive: boolean;
  acknowledged: boolean;
  createdAt: string;
}

export interface ReliefLocation {
  id: string;
  name: string;
  type: 'Hospital / Medical Hub' | 'State Relief Camp' | 'Helipad / Air-Drop Point' | 'Food Supply Depot' | 'District Emergency Center';
  district: string;
  state: string;
  lat: number;
  lng: number;
  capacityPersons: number;
  currentOccupancy: number;
  medicalSuppliesStockPct: number;
  foodWaterStockPct: number;
  oxygenCylindersAvailable: number;
  contactOfficer: string;
  contactPhone: string;
  status: 'Operational' | 'Critical Shortage' | 'Isolated / Cut Off';
}

export interface DisasterModeState {
  isActivated: boolean;
  declaredBy: string;
  declarationTimestamp: string | null;
  severityLevel: 'LEVEL 1: LOCAL WATCH' | 'LEVEL 2: DISTRICT EMERGENCY' | 'LEVEL 3: REGIONAL RED ALERT';
  affectedDistricts: string[];
  emergencyGreenCorridors: string[];
  blockedCorridorsCount: number;
  activeIncidentsCount: number;
  criticalSupplyDeliveriesInTransit: number;
  isolatedReliefCampsCount: number;
  situationBrief: string;
}

export interface AnalyticsSummary {
  totalRoutes: number;
  openRoutes: number;
  cautionRoutes: number;
  highRiskRoutes: number;
  blockedRoutes: number;
  averageHealthScore: number;
  activeVehicles: number;
  activeDeliveries: number;
  criticalDeliveries: number;
  unresolvedIncidents: number;
  criticalAlerts: number;
  offlineQueueCount: number;
}

// --- AI / ML Modular Prediction Types ---
export interface MlPredictionInput {
  rainfall_24h_mm: number;
  soil_saturation_idx: number;
  slope_angle_deg: number;
  river_level_m: number;
  hist_landslide_freq: number;
  road_elevation_m: number;
  drainage_capacity_pct: number;
  road_degradation_pct: number;
  traffic_density_vph: number;
  road_width_m: number;
  seismic_index: number;
  terrain_type?: string;
  corridor_code?: string;
  corridor_name?: string;
  state?: string;
}

export interface MlContributingFactor {
  factor: string;
  value: string;
  impact: 'critical' | 'high' | 'moderate' | 'low';
  weight_pct: number;
  description: string;
}

export interface MlUnifiedPredictionResult {
  is_demo_data: boolean;
  disclaimer: string;
  model_version: string;
  corridor_code: string;
  corridor_name: string;
  state: string;
  prediction_confidence_pct: number;
  landslide_risk: {
    risk_pct: number;
    category: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
    confidence_pct: number;
    primary_trigger: string;
  };
  flood_disruption_risk: {
    risk_pct: number;
    category: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
    confidence_pct: number;
    primary_trigger: string;
  };
  road_disruption_probability: {
    probability_pct: number;
    category: 'OPEN' | 'DELAY_LIKELY' | 'CRITICAL_HAZARD' | 'BLOCKED';
    confidence_pct: number;
    status_code: string;
  };
  expected_delivery_delay: {
    delay_mins: number;
    delay_category: 'ON_TIME' | 'MINOR' | 'MODERATE' | 'SEVERE';
    delay_formatted: string;
  };
  primary_contributing_factor: string;
  main_contributing_factors: MlContributingFactor[];
  recommended_action: string;
  input_telemetry: MlPredictionInput;
  generated_at?: string;
}

export interface MlModelMetrics {
  model_name: string;
  version: string;
  is_demo_data: boolean;
  r2_score: number;
  overall_accuracy_pct: number;
  landslide_f1_score: number;
  flood_f1_score: number;
  disruption_auc_roc: number;
  delay_rmse_mins: number;
  delay_mae_mins: number;
  training_samples_count: number;
  validation_samples_count: number;
  features: string[];
  confusion_matrix: {
    OPEN: Record<string, number>;
    DELAY_LIKELY: Record<string, number>;
    CRITICAL_HAZARD: Record<string, number>;
    BLOCKED: Record<string, number>;
  };
}

export interface SyntheticDatasetSample {
  sample_id: string;
  corridor_code: string;
  corridor_name: string;
  state: string;
  terrain_type: string;
  rainfall_24h_mm: number;
  soil_saturation_idx: number;
  slope_angle_deg: number;
  river_level_m: number;
  hist_landslide_freq: number;
  road_elevation_m: number;
  drainage_capacity_pct: number;
  road_degradation_pct: number;
  traffic_density_vph: number;
  road_width_m: number;
  seismic_index: number;
  landslide_risk_pct: number;
  landslide_category: string;
  flood_risk_pct: number;
  flood_category: string;
  road_disruption_prob_pct: number;
  disruption_category: string;
  expected_delay_mins: number;
  delay_category: string;
  confidence_score: number;
  primary_contributing_factor: string;
  recommended_action: string;
  is_demo_data: boolean;
}


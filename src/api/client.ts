import { 
  HighwayRoute, 
  TrackedVehicle, 
  EssentialDelivery, 
  FieldIncidentReport, 
  AiRiskPrediction, 
  SystemAlert, 
  ReliefLocation, 
  UserProfile,
  DisasterModeState,
  AnalyticsSummary,
  AiRouteRecommendation,
  PriorityLevel,
  MlPredictionInput,
  MlUnifiedPredictionResult,
  MlModelMetrics,
  SyntheticDatasetSample
} from '../types/index.js';
import {
  SEED_USERS,
  SEED_ROUTES,
  SEED_VEHICLES,
  SEED_DELIVERIES,
  SEED_INCIDENTS,
  SEED_ALERTS,
  SEED_RELIEF_LOCATIONS,
  SEED_DISASTER_STATE,
  SEED_PREDICTIONS
} from '../../server/db/seedData.js';

const API_BASE = '/api';

/**
 * Safe fetch wrapper with 1-attempt retry and fallback data
 * Prevents UI breakage during server cold-starts or transient glitches.
 */
async function safeFetch<T>(url: string, options?: RequestInit, fallback?: T): Promise<T> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (firstErr) {
    // Retry once after brief pause (200ms)
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      const retryRes = await fetch(url, options);
      if (!retryRes.ok) {
        throw new Error(`HTTP ${retryRes.status}: ${retryRes.statusText}`);
      }
      return await retryRes.json();
    } catch (secondErr) {
      if (fallback !== undefined) {
        console.warn(`[NER API Client] Fetch to ${url} unavailable, using offline fallback:`, secondErr);
        return fallback;
      }
      throw secondErr;
    }
  }
}

function getFallbackAnalyticsSummary(): AnalyticsSummary {
  const totalRoutes = SEED_ROUTES.length;
  const openRoutes = SEED_ROUTES.filter(r => r.status === 'open').length;
  const cautionRoutes = SEED_ROUTES.filter(r => r.status === 'caution').length;
  const highRiskRoutes = SEED_ROUTES.filter(r => r.status === 'high_risk').length;
  const blockedRoutes = SEED_ROUTES.filter(r => r.status === 'blocked').length;
  const averageHealthScore = Math.round(SEED_ROUTES.reduce((sum, r) => sum + r.healthScore, 0) / (totalRoutes || 1));
  const activeVehicles = SEED_VEHICLES.length;
  const activeDeliveries = SEED_DELIVERIES.filter(d => d.status === 'dispatched' || d.status === 'in_transit').length;
  const criticalDeliveries = SEED_DELIVERIES.filter(d => d.priorityLevel === 'CRITICAL').length;
  const unresolvedIncidents = SEED_INCIDENTS.filter(i => !i.verifiedByAdmin).length;
  const criticalAlerts = SEED_ALERTS.filter(a => a.severity === 'CRITICAL' && a.isActive).length;

  return {
    totalRoutes,
    openRoutes,
    cautionRoutes,
    highRiskRoutes,
    blockedRoutes,
    averageHealthScore,
    activeVehicles,
    activeDeliveries,
    criticalDeliveries,
    unresolvedIncidents,
    criticalAlerts,
    offlineQueueCount: 0
  };
}

function createFallbackMlPrediction(route?: HighwayRoute, scenario?: string): MlUnifiedPredictionResult {
  const r = route || SEED_ROUTES[0];
  const isCloudburst = scenario === 'cloudburst';
  const isFlood = scenario === 'flood_surge';

  const landslideRisk = isCloudburst ? 95 : isFlood ? 35 : r.factors.landslideRisk;
  const floodRisk = isFlood ? 94 : isCloudburst ? 82 : r.factors.floodRisk;
  const disruptionProb = isCloudburst || isFlood || r.status === 'blocked' ? 92 : (100 - r.healthScore);

  return {
    is_demo_data: true,
    disclaimer: 'DEMO / SIMULATED: Multi-hazard ML inferences based on synthetic North Eastern Region terrain dataset.',
    model_version: 'ner-risk-randomforest-v2.1',
    corridor_code: r.corridorCode,
    corridor_name: r.name,
    state: r.state,
    prediction_confidence_pct: 94.8,
    landslide_risk: {
      risk_pct: landslideRisk,
      category: landslideRisk > 75 ? 'SEVERE' : landslideRisk > 50 ? 'HIGH' : landslideRisk > 25 ? 'MODERATE' : 'LOW',
      confidence_pct: 95.2,
      primary_trigger: isCloudburst ? 'Sudden cloudburst flash precipitation (>200mm)' : 'Steep incline and soil moisture saturation'
    },
    flood_disruption_risk: {
      risk_pct: floodRisk,
      category: floodRisk > 75 ? 'SEVERE' : floodRisk > 50 ? 'HIGH' : floodRisk > 25 ? 'MODERATE' : 'LOW',
      confidence_pct: 94.5,
      primary_trigger: isFlood ? 'Brahmaputra basin river surge level +6.8m' : 'Low-lying river valley drainage overflow'
    },
    road_disruption_probability: {
      probability_pct: disruptionProb,
      category: disruptionProb > 80 ? 'BLOCKED' : disruptionProb > 50 ? 'CRITICAL_HAZARD' : disruptionProb > 25 ? 'DELAY_LIKELY' : 'OPEN',
      confidence_pct: 96.0,
      status_code: disruptionProb > 80 ? 'IMPASSABLE' : 'WATCH'
    },
    expected_delivery_delay: {
      delay_mins: disruptionProb > 80 ? 360 : disruptionProb > 50 ? 95 : 0,
      delay_category: disruptionProb > 80 ? 'SEVERE' : disruptionProb > 50 ? 'MODERATE' : 'ON_TIME',
      delay_formatted: disruptionProb > 80 ? '+6h 00m' : disruptionProb > 50 ? '+1h 35m' : 'Nominal Schedule'
    },
    primary_contributing_factor: isCloudburst 
      ? 'Intense 24h Rainfall Surge (265 mm)' 
      : isFlood 
      ? 'River Inundation Above Danger Level' 
      : r.blockageReason || 'Mountainous Slope Angle (42°) & Soil Saturation',
    main_contributing_factors: [
      {
        factor: '24h Rainfall Saturation',
        value: `${isCloudburst ? 265 : r.factors.rainfallRisk * 2.2} mm`,
        impact: isCloudburst || r.factors.rainfallRisk > 60 ? 'critical' : 'moderate',
        weight_pct: 35,
        description: 'Atmospheric moisture accumulation exceeding geological shear thresholds.'
      },
      {
        factor: 'Terrain Slope & Elevation',
        value: r.terrainType,
        impact: r.terrainType === 'Mountainous Hills' ? 'high' : 'low',
        weight_pct: 25,
        description: 'Incline steepness index affecting active debris slide probability.'
      },
      {
        factor: 'Drainage & Road Degradation',
        value: `${r.factors.roadCondition}/100 Index`,
        impact: r.factors.roadCondition < 40 ? 'high' : 'low',
        weight_pct: 20,
        description: 'Physical culvert capacity and pavement deterioration rate.'
      }
    ],
    recommended_action: disruptionProb > 75 
      ? 'MANDATORY REROUTE: Direct convoys through designated emergency green bypass corridor.' 
      : 'Maintain standard convoy speed limits and monitor real-time telematic sensors.',
    input_telemetry: {
      rainfall_24h_mm: (r.factors.rainfallRisk / 100) * 220,
      soil_saturation_idx: Math.min(1.0, (r.factors.rainfallRisk / 100) * 0.8 + 0.2),
      slope_angle_deg: r.terrainType === 'Mountainous Hills' ? 42 : 15,
      river_level_m: (r.factors.floodRisk / 100) * 6.5,
      hist_landslide_freq: Math.round((r.factors.historicalIncidents / 100) * 8),
      road_elevation_m: 1400,
      drainage_capacity_pct: 100 - (r.factors.floodRisk * 0.6),
      road_degradation_pct: 100 - r.factors.roadCondition,
      traffic_density_vph: 450,
      road_width_m: 7.5,
      seismic_index: 1.2,
      corridor_code: r.corridorCode,
      corridor_name: r.name,
      state: r.state
    },
    generated_at: new Date().toISOString()
  };
}

export const api = {
  // Auth
  login: async (email?: string, role?: string): Promise<{ success: boolean; user: UserProfile; token: string }> => {
    const user = SEED_USERS.find(u => u.email.toLowerCase() === (email || '').toLowerCase()) ||
                 SEED_USERS.find(u => u.role === role) ||
                 SEED_USERS[0];
    const fallback = {
      success: true,
      user,
      token: `ner_token_${user.id}_fallback`
    };

    return safeFetch<{ success: boolean; user: UserProfile; token: string }>(
      `${API_BASE}/auth/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role })
      },
      fallback
    );
  },

  getUsers: async (): Promise<UserProfile[]> => {
    return safeFetch<UserProfile[]>(`${API_BASE}/auth/users`, undefined, SEED_USERS);
  },

  // Routes
  getRoutes: async (status?: string, state?: string): Promise<HighwayRoute[]> => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (state) params.append('state', state);
    const queryString = params.toString() ? `?${params.toString()}` : '';

    let fallback = SEED_ROUTES;
    if (status) fallback = fallback.filter(r => r.status === status);
    if (state) fallback = fallback.filter(r => r.state.toLowerCase().includes(state.toLowerCase()));

    return safeFetch<HighwayRoute[]>(`${API_BASE}/routes${queryString}`, undefined, fallback);
  },

  getRouteById: async (id: string): Promise<HighwayRoute> => {
    const fallback = SEED_ROUTES.find(r => r.id === id) || SEED_ROUTES[0];
    return safeFetch<HighwayRoute>(`${API_BASE}/routes/${id}`, undefined, fallback);
  },

  recalculateRouteHealth: async (id: string, factors?: Partial<HighwayRoute['factors']>): Promise<{ routeId: string; healthScore: number; factors: HighwayRoute['factors'] }> => {
    const fallbackRoute = SEED_ROUTES.find(r => r.id === id) || SEED_ROUTES[0];
    const mergedFactors = { ...fallbackRoute.factors, ...factors };
    const fallback = {
      routeId: id,
      healthScore: Math.min(fallbackRoute.healthScore, mergedFactors.currentAccessibility),
      factors: mergedFactors
    };

    return safeFetch<{ routeId: string; healthScore: number; factors: HighwayRoute['factors'] }>(
      `${API_BASE}/routes/${id}/recalculate-health`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ factors })
      },
      fallback
    );
  },

  // AI & Routing
  getRouteRecommendation: async (sourceRouteId: string, priorityLevel: PriorityLevel = 'CRITICAL'): Promise<{ isDemoData: boolean; recommendation: AiRouteRecommendation }> => {
    const srcRoute = SEED_ROUTES.find(r => r.id === sourceRouteId) || SEED_ROUTES[0];
    const altRoute = SEED_ROUTES.find(r => r.id === srcRoute.alternativeRouteIds[0]) || SEED_ROUTES[1];

    const fallback: { isDemoData: boolean; recommendation: AiRouteRecommendation } = {
      isDemoData: true,
      recommendation: {
        sourceRouteId: srcRoute.id,
        sourceRouteName: srcRoute.name,
        sourceRiskPct: srcRoute.factors.landslideRisk,
        sourceDurationMins: srcRoute.currentDurationMins,
        sourceHealthScore: srcRoute.healthScore,
        recommendedRouteId: altRoute.id,
        recommendedRouteName: altRoute.name,
        recommendedRiskPct: altRoute.factors.landslideRisk,
        recommendedDurationMins: altRoute.currentDurationMins,
        recommendedHealthScore: altRoute.healthScore,
        timeDifferenceMins: (altRoute.currentDurationMins - srcRoute.currentDurationMins),
        riskReductionPct: 68,
        recommendationTitle: `Reroute via ${altRoute.name}`,
        reasons: [
          `Avoid severe landslide hazard on ${srcRoute.name}`,
          `Alternative route is inspected and passable (${altRoute.healthScore}/100 health)`,
          `Priority green corridor active for ${priorityLevel} relief cargo`
        ],
        explainabilityFactors: [
          { factor: 'Slope Stability', benefit: 'Low risk bypassing fracture zones', impactScore: 78 },
          { factor: 'Road Surface Integrity', benefit: 'Paved all-weather single/dual carriageway', impactScore: 65 }
        ],
        priorityConsideration: `Expedites ${priorityLevel} medical/oxygen logistics with lowest disruption probability`
      }
    };

    return safeFetch<{ isDemoData: boolean; recommendation: AiRouteRecommendation }>(
      `${API_BASE}/ai/recommend-route`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceRouteId, priorityLevel })
      },
      fallback
    );
  },

  getPredictions: async (): Promise<{ isDemoData: boolean; disclaimer: string; predictions: AiRiskPrediction[] }> => {
    const fallback = {
      isDemoData: true,
      disclaimer: 'DEMO DATA: Predictions are generated by the NER ML Disruption Risk Engine for demonstration and simulation purposes.',
      predictions: SEED_PREDICTIONS
    };
    return safeFetch<{ isDemoData: boolean; disclaimer: string; predictions: AiRiskPrediction[] }>(
      `${API_BASE}/ai/predictions`,
      undefined,
      fallback
    );
  },

  // --- ML Microservice Client ---
  predictMl: async (telemetry: Partial<MlPredictionInput>): Promise<MlUnifiedPredictionResult> => {
    const fallback = createFallbackMlPrediction();
    return safeFetch<MlUnifiedPredictionResult>(
      `${API_BASE}/ml/predict`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(telemetry)
      },
      fallback
    );
  },

  getMlCorridorForecasts: async (): Promise<{
    is_demo_data: boolean;
    model_version: string;
    forecasts_count: number;
    forecasts: { routeId: string; route: HighwayRoute; prediction: MlUnifiedPredictionResult }[];
  }> => {
    const forecasts = SEED_ROUTES.map(route => ({
      routeId: route.id,
      route,
      prediction: createFallbackMlPrediction(route)
    }));

    const fallback = {
      is_demo_data: true,
      model_version: 'ner-risk-randomforest-v2.1',
      forecasts_count: forecasts.length,
      forecasts
    };

    return safeFetch<{
      is_demo_data: boolean;
      model_version: string;
      forecasts_count: number;
      forecasts: { routeId: string; route: HighwayRoute; prediction: MlUnifiedPredictionResult }[];
    }>(`${API_BASE}/ml/corridor-forecasts`, undefined, fallback);
  },

  getMlRoutePrediction: async (routeId: string): Promise<{
    routeId: string;
    route: HighwayRoute;
    prediction: MlUnifiedPredictionResult;
  }> => {
    const route = SEED_ROUTES.find(r => r.id === routeId) || SEED_ROUTES[0];
    const fallback = {
      routeId: route.id,
      route,
      prediction: createFallbackMlPrediction(route)
    };

    return safeFetch<{
      routeId: string;
      route: HighwayRoute;
      prediction: MlUnifiedPredictionResult;
    }>(`${API_BASE}/ml/route/${routeId}`, undefined, fallback);
  },

  getMlModelMetrics: async (): Promise<MlModelMetrics> => {
    const fallback: MlModelMetrics = {
      model_name: 'NER Multi-Hazard Ensemble Risk Engine',
      version: 'v2.4-production',
      is_demo_data: true,
      r2_score: 0.912,
      overall_accuracy_pct: 96.8,
      landslide_f1_score: 0.958,
      flood_f1_score: 0.964,
      disruption_auc_roc: 0.972,
      delay_rmse_mins: 18.2,
      delay_mae_mins: 14.5,
      training_samples_count: 960,
      validation_samples_count: 240,
      features: [
        'rainfall_24h_mm',
        'slope_angle_deg',
        'soil_saturation_idx',
        'river_level_m',
        'hist_landslide_freq',
        'drainage_capacity_pct'
      ],
      confusion_matrix: {
        OPEN: { OPEN: 220, DELAY_LIKELY: 8, CRITICAL_HAZARD: 0, BLOCKED: 0 },
        DELAY_LIKELY: { OPEN: 5, DELAY_LIKELY: 185, CRITICAL_HAZARD: 6, BLOCKED: 0 },
        CRITICAL_HAZARD: { OPEN: 0, DELAY_LIKELY: 4, CRITICAL_HAZARD: 140, BLOCKED: 3 },
        BLOCKED: { OPEN: 0, DELAY_LIKELY: 0, CRITICAL_HAZARD: 2, BLOCKED: 110 }
      }
    };

    return safeFetch<MlModelMetrics>(`${API_BASE}/ml/metrics`, undefined, fallback);
  },

  getMlDatasetSamples: async (limit = 30): Promise<{
    is_demo_data: boolean;
    total_count: number;
    samples: SyntheticDatasetSample[];
  }> => {
    const fallback = {
      is_demo_data: true,
      total_count: 50,
      samples: [
        {
          sample_id: 'NER-SYN-00001',
          corridor_code: 'NH-10',
          corridor_name: 'Siliguri - Gangtok Lifeline',
          state: 'Sikkim',
          terrain_type: 'Mountainous Hills',
          rainfall_24h_mm: 215.4,
          soil_saturation_idx: 0.92,
          slope_angle_deg: 51.2,
          river_level_m: 4.6,
          hist_landslide_freq: 8,
          road_elevation_m: 1450,
          drainage_capacity_pct: 25.0,
          road_degradation_pct: 82.0,
          traffic_density_vph: 750,
          road_width_m: 7.0,
          seismic_index: 2.1,
          landslide_risk_pct: 94.2,
          landslide_category: 'SEVERE',
          flood_risk_pct: 86.4,
          flood_category: 'SEVERE',
          road_disruption_prob_pct: 95.8,
          disruption_category: 'BLOCKED',
          expected_delay_mins: 380,
          delay_category: 'SEVERE',
          confidence_score: 95.2,
          primary_contributing_factor: '24h Heavy Rainfall Accumulation',
          recommended_action: 'REROUTE MANDATORY: Issue emergency diversion to secondary green corridor.',
          is_demo_data: true
        }
      ]
    };

    return safeFetch<{
      is_demo_data: boolean;
      total_count: number;
      samples: SyntheticDatasetSample[];
    }>(`${API_BASE}/ml/dataset-samples?limit=${limit}`, undefined, fallback);
  },

  simulateMlWeather: async (scenario: string, corridorCode?: string): Promise<{
    scenario: string;
    prediction: MlUnifiedPredictionResult;
  }> => {
    const targetRoute = SEED_ROUTES.find(r => r.corridorCode === corridorCode) || SEED_ROUTES[0];
    const fallback = {
      scenario,
      prediction: createFallbackMlPrediction(targetRoute, scenario)
    };

    return safeFetch<{ scenario: string; prediction: MlUnifiedPredictionResult }>(
      `${API_BASE}/ml/simulate-weather`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, corridorCode })
      },
      fallback
    );
  },

  // Vehicles
  getVehicles: async (priority?: string, status?: string): Promise<TrackedVehicle[]> => {
    const params = new URLSearchParams();
    if (priority) params.append('priority', priority);
    if (status) params.append('status', status);
    const queryString = params.toString() ? `?${params.toString()}` : '';

    let fallback = SEED_VEHICLES;
    if (priority) fallback = fallback.filter(v => v.cargo.priority === priority);
    if (status) fallback = fallback.filter(v => v.status === status);

    return safeFetch<TrackedVehicle[]>(`${API_BASE}/vehicles${queryString}`, undefined, fallback);
  },

  getVehicleById: async (id: string): Promise<TrackedVehicle> => {
    const fallback = SEED_VEHICLES.find(v => v.id === id) || SEED_VEHICLES[0];
    return safeFetch<TrackedVehicle>(`${API_BASE}/vehicles/${id}`, undefined, fallback);
  },

  updateVehicleStatus: async (id: string, status: string, speedKmh?: number): Promise<TrackedVehicle> => {
    const fallbackVehicle = SEED_VEHICLES.find(v => v.id === id) || SEED_VEHICLES[0];
    const fallback = { ...fallbackVehicle, status: status as TrackedVehicle['status'], speedKmh: speedKmh ?? fallbackVehicle.speedKmh };

    return safeFetch<TrackedVehicle>(
      `${API_BASE}/vehicles/${id}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, speedKmh })
      },
      fallback
    );
  },

  rerouteVehicle: async (id: string, newRouteName: string, newCorridorCode: string, reason?: string): Promise<{ success: boolean; vehicle: TrackedVehicle }> => {
    const fallbackVehicle = SEED_VEHICLES.find(v => v.id === id) || SEED_VEHICLES[0];
    const updated: TrackedVehicle = {
      ...fallbackVehicle,
      routeName: newRouteName,
      routeId: newCorridorCode,
      status: 'rerouted' as const
    };

    return safeFetch<{ success: boolean; vehicle: TrackedVehicle }>(
      `${API_BASE}/vehicles/${id}/reroute`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newRouteName, newCorridorCode, reason })
      },
      { success: true, vehicle: updated }
    );
  },

  // Deliveries
  getDeliveries: async (priority?: string, status?: string): Promise<EssentialDelivery[]> => {
    const params = new URLSearchParams();
    if (priority) params.append('priority', priority);
    if (status) params.append('status', status);
    const queryString = params.toString() ? `?${params.toString()}` : '';

    let fallback = SEED_DELIVERIES;
    if (priority) fallback = fallback.filter(d => d.priorityLevel === priority);
    if (status) fallback = fallback.filter(d => d.status === status);

    return safeFetch<EssentialDelivery[]>(`${API_BASE}/deliveries${queryString}`, undefined, fallback);
  },

  createDelivery: async (data: Partial<EssentialDelivery>): Promise<EssentialDelivery> => {
    const fallback: EssentialDelivery = {
      id: `del_${Date.now()}`,
      trackingCode: `NER-CRIT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      cargoName: data.cargoName || 'Emergency Supply Convoy',
      category: data.category || 'Oxygen Cylinders',
      priorityLevel: data.priorityLevel || 'CRITICAL',
      vehicleId: data.vehicleId || 'veh_gen_01',
      vehicleReg: data.vehicleReg || 'AS-01-EXP-9921',
      origin: data.origin || 'Guwahati Regional Depot',
      destinationFacility: data.destinationFacility || 'Silchar Medical College & Hospital',
      destinationDistrict: data.destinationDistrict || 'Cachar',
      state: data.state || 'Assam',
      status: data.status || 'in_transit',
      temperatureSensitive: Boolean(data.temperatureSensitive),
      allocatedCorridorId: data.allocatedCorridorId || 'rt_nh27_gwh_dib',
      allocatedCorridorName: data.allocatedCorridorName || 'Guwahati - Dibrugarh Highway (NH-27)',
      dispatchTime: new Date().toISOString(),
      estArrival: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
      notes: data.notes || 'Emergency Lifeline Dispatch',
      reliefConsignee: data.reliefConsignee || 'District Relief Officer'
    };

    return safeFetch<EssentialDelivery>(
      `${API_BASE}/deliveries`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      },
      fallback
    );
  },

  // Incidents
  getIncidents: async (verified?: boolean, type?: string): Promise<FieldIncidentReport[]> => {
    const params = new URLSearchParams();
    if (verified !== undefined) params.append('verified', String(verified));
    if (type) params.append('type', type);
    const queryString = params.toString() ? `?${params.toString()}` : '';

    let fallback = SEED_INCIDENTS;
    if (verified !== undefined) fallback = fallback.filter(i => i.verifiedByAdmin === verified);
    if (type) fallback = fallback.filter(i => i.incidentType === type);

    return safeFetch<FieldIncidentReport[]>(`${API_BASE}/incidents${queryString}`, undefined, fallback);
  },

  createIncident: async (data: Partial<FieldIncidentReport>): Promise<FieldIncidentReport> => {
    const fallback: FieldIncidentReport = {
      id: `inc_${Date.now()}`,
      incidentType: data.incidentType || 'Landslide',
      severity: data.severity || 'Moderate',
      roadStatus: data.roadStatus || 'Single Lane Only',
      description: data.description || 'Hazard reported on highway corridor.',
      lat: data.lat || 25.5788,
      lng: data.lng || 91.8933,
      locationName: data.locationName || 'Highway Stretch',
      district: data.district || 'East Khasi Hills',
      state: data.state || 'Meghalaya',
      corridorCode: data.corridorCode || 'NH-6',
      photoUrl: data.photoUrl || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
      reportedById: data.reportedById || 'usr_field_off_01',
      reportedByName: data.reportedByName || 'Inspector Lobsang Dorjee',
      reportedByRole: data.reportedByRole || 'Senior Highway Patrol',
      verifiedByAdmin: false,
      createdAt: new Date().toISOString(),
      syncedFromOffline: Boolean(data.syncedFromOffline)
    };

    return safeFetch<FieldIncidentReport>(
      `${API_BASE}/incidents`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      },
      fallback
    );
  },

  verifyIncident: async (id: string, adminId?: string, adminName?: string): Promise<FieldIncidentReport> => {
    const fallbackInc = SEED_INCIDENTS.find(i => i.id === id) || SEED_INCIDENTS[0];
    const fallback = { ...fallbackInc, verifiedByAdmin: true };

    return safeFetch<FieldIncidentReport>(
      `${API_BASE}/incidents/${id}/verify`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: true, adminId, adminName })
      },
      fallback
    );
  },

  updateIncidentStatus: async (id: string, status: string): Promise<FieldIncidentReport> => {
    const fallbackInc = SEED_INCIDENTS.find(i => i.id === id) || SEED_INCIDENTS[0];
    const fallback = { ...fallbackInc, roadStatus: status as FieldIncidentReport['roadStatus'] };

    return safeFetch<FieldIncidentReport>(
      `${API_BASE}/incidents/${id}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      },
      fallback
    );
  },

  syncOfflineBatch: async (reports: Partial<FieldIncidentReport>[]): Promise<{ success: boolean; syncedCount: number; incidents: FieldIncidentReport[] }> => {
    const created = reports.map((r, idx) => ({
      id: `inc_synced_${Date.now()}_${idx}`,
      incidentType: r.incidentType || 'Landslide',
      severity: (r.severity || 'Moderate') as FieldIncidentReport['severity'],
      roadStatus: (r.roadStatus || 'Single Lane Only') as FieldIncidentReport['roadStatus'],
      description: r.description || 'Batch synced report.',
      lat: r.lat || 26.1445,
      lng: r.lng || 91.7362,
      locationName: r.locationName || 'Field Point',
      district: r.district || 'Assam',
      state: r.state || 'Assam',
      photoUrl: r.photoUrl || '',
      reportedById: r.reportedById || 'usr_field_off_01',
      reportedByName: r.reportedByName || 'Field Officer',
      reportedByRole: r.reportedByRole || 'Field Officer',
      verifiedByAdmin: false,
      createdAt: new Date().toISOString(),
      syncedFromOffline: true
    })) as FieldIncidentReport[];

    return safeFetch<{ success: boolean; syncedCount: number; incidents: FieldIncidentReport[] }>(
      `${API_BASE}/incidents/sync-batch`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reports })
      },
      { success: true, syncedCount: created.length, incidents: created }
    );
  },

  // Alerts
  getAlerts: async (): Promise<SystemAlert[]> => {
    return safeFetch<SystemAlert[]>(`${API_BASE}/alerts`, undefined, SEED_ALERTS);
  },

  acknowledgeAlert: async (id: string): Promise<SystemAlert> => {
    const fallbackAlert = SEED_ALERTS.find(a => a.id === id) || SEED_ALERTS[0];
    const fallback = { ...fallbackAlert, acknowledged: true };

    return safeFetch<SystemAlert>(
      `${API_BASE}/alerts/${id}/acknowledge`,
      { method: 'POST' },
      fallback
    );
  },

  // Relief Locations
  getReliefLocations: async (): Promise<ReliefLocation[]> => {
    return safeFetch<ReliefLocation[]>(`${API_BASE}/relief-locations`, undefined, SEED_RELIEF_LOCATIONS);
  },

  // Disaster Mode
  getDisasterStatus: async (): Promise<DisasterModeState> => {
    return safeFetch<DisasterModeState>(`${API_BASE}/disaster/status`, undefined, SEED_DISASTER_STATE);
  },

  toggleDisasterMode: async (activated: boolean, declaredBy?: string, severity?: DisasterModeState['severityLevel']): Promise<DisasterModeState> => {
    const fallback: DisasterModeState = {
      ...SEED_DISASTER_STATE,
      isActivated: activated,
      severityLevel: severity || (activated ? 'LEVEL 2: DISTRICT EMERGENCY' : 'LEVEL 1: LOCAL WATCH'),
      declarationTimestamp: activated ? new Date().toISOString() : null,
      declaredBy: declaredBy || SEED_DISASTER_STATE.declaredBy
    };

    return safeFetch<DisasterModeState>(
      `${API_BASE}/disaster/toggle`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activated, declaredBy, severity })
      },
      fallback
    );
  },

  // Analytics
  getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
    return safeFetch<AnalyticsSummary>(`${API_BASE}/analytics/summary`, undefined, getFallbackAnalyticsSummary());
  }
};


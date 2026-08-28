/**
 * Server-Side ML Inference Engine for NER Disruption & Risk Prediction
 * Implements baseline machine learning models matching the Python ML service.
 * All predictions are marked as DEMO / SIMULATED.
 */

export interface TelemetryFeatures {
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

export interface ContributingFactor {
  factor: string;
  value: string;
  impact: 'critical' | 'high' | 'moderate' | 'low';
  weight_pct: number;
  description: string;
}

export interface UnifiedMlPrediction {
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
  main_contributing_factors: ContributingFactor[];
  recommended_action: string;
  input_telemetry: TelemetryFeatures;
  generated_at: string;
}

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, val));
}

export class ServerMlEngine {
  private static instance: ServerMlEngine;
  public readonly modelVersion = 'NER-GisML v1.4-Baseline';

  public static getInstance(): ServerMlEngine {
    if (!ServerMlEngine.instance) {
      ServerMlEngine.instance = new ServerMlEngine();
    }
    return ServerMlEngine.instance;
  }

  // Feature Normalizer
  private normalizeFeatures(f: TelemetryFeatures) {
    return {
      rainfall: clamp((f.rainfall_24h_mm || 0) / 320.0, 0, 1),
      soil: clamp(f.soil_saturation_idx || 0, 0, 1),
      slope: clamp(((f.slope_angle_deg || 15) - 5) / 60.0, 0, 1),
      river: clamp((f.river_level_m || 0) / 10.0, 0, 1),
      hist: clamp((f.hist_landslide_freq || 0) / 12.0, 0, 1),
      elevation: clamp(((f.road_elevation_m || 500) - 40) / 3160.0, 0, 1),
      drainage: clamp((f.drainage_capacity_pct || 70) / 100.0, 0, 1),
      road_deg: clamp((f.road_degradation_pct || 20) / 100.0, 0, 1),
      traffic: clamp((f.traffic_density_vph || 400) / 2000.0, 0, 1),
      width: clamp(((f.road_width_m || 7.5) - 3.5) / 11.5, 0, 1),
      seismic: clamp((f.seismic_index || 0) / 5.0, 0, 1)
    };
  }

  public predictLandslide(f: TelemetryFeatures): { risk_pct: number; category: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE' } {
    const n = this.normalizeFeatures(f);
    const score = 2.5 +
      (n.slope * 38.0) +
      (n.rainfall * 32.0) +
      (n.soil * 24.0) +
      (n.hist * 14.0) +
      (n.seismic * 8.0) +
      (n.elevation * 4.0) +
      (n.slope * n.soil * 12.0);

    const risk_pct = Number(clamp(score, 0, 100).toFixed(1));
    let category: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE' = 'LOW';
    if (risk_pct >= 75) category = 'SEVERE';
    else if (risk_pct >= 50) category = 'HIGH';
    else if (risk_pct >= 25) category = 'MODERATE';

    return { risk_pct, category };
  }

  public predictFlood(f: TelemetryFeatures, terrainType = 'River Valley Basin'): { risk_pct: number; category: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE' } {
    const n = this.normalizeFeatures(f);
    const terrainMult = terrainType.includes('Valley') || terrainType.includes('Basin') ? 1.35 : 0.75;
    
    const raw = (
      3.0 +
      (n.river * 42.0) +
      (n.rainfall * 38.0) +
      ((1.0 - n.drainage) * 28.0) +
      (n.soil * 18.0) +
      (n.road_deg * 8.0)
    ) * terrainMult;

    const risk_pct = Number(clamp(raw, 0, 100).toFixed(1));
    let category: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE' = 'LOW';
    if (risk_pct >= 75) category = 'SEVERE';
    else if (risk_pct >= 50) category = 'HIGH';
    else if (risk_pct >= 25) category = 'MODERATE';

    return { risk_pct, category };
  }

  public predictRoadDisruption(landslidePct: number, floodPct: number, f: TelemetryFeatures): { probability_pct: number; category: 'OPEN' | 'DELAY_LIKELY' | 'CRITICAL_HAZARD' | 'BLOCKED' } {
    const n = this.normalizeFeatures(f);
    const maxHazard = Math.max(landslidePct, floodPct);
    const composite = (landslidePct * 0.52) + (floodPct * 0.48);
    const dominant = Math.max(composite, maxHazard * 0.85);

    const roadComp = n.road_deg * 18.0;
    const trafficComp = n.traffic * 12.0;
    const widthComp = (1.0 - n.width) * 8.0;

    let raw = dominant + roadComp + trafficComp + widthComp;
    if (maxHazard >= 80) raw = Math.max(raw, 86.0);

    const probability_pct = Number(clamp(raw, 0, 100).toFixed(1));
    let category: 'OPEN' | 'DELAY_LIKELY' | 'CRITICAL_HAZARD' | 'BLOCKED' = 'OPEN';
    if (probability_pct >= 80) category = 'BLOCKED';
    else if (probability_pct >= 55) category = 'CRITICAL_HAZARD';
    else if (probability_pct >= 30) category = 'DELAY_LIKELY';

    return { probability_pct, category };
  }

  public predictDeliveryDelay(disruptionProb: number, disruptionCat: string, f: TelemetryFeatures): { delay_mins: number; delay_category: 'ON_TIME' | 'MINOR' | 'MODERATE' | 'SEVERE'; delay_formatted: string } {
    const n = this.normalizeFeatures(f);
    let delay = 5.0;
    let delay_category: 'ON_TIME' | 'MINOR' | 'MODERATE' | 'SEVERE' = 'ON_TIME';

    if (disruptionCat === 'BLOCKED') {
      delay = 5.0 + (disruptionProb * 3.2) + 180.0;
      delay_category = 'SEVERE';
    } else if (disruptionCat === 'CRITICAL_HAZARD') {
      delay = 5.0 + (disruptionProb * 2.1) + 45.0;
      delay_category = 'MODERATE';
    } else if (disruptionCat === 'DELAY_LIKELY') {
      delay = 5.0 + (disruptionProb * 0.9);
      delay_category = 'MINOR';
    } else {
      delay = 5.0 + (n.traffic * 15.0);
      delay_category = 'ON_TIME';
    }

    const delay_mins = Math.round(clamp(delay, 0, 720));
    const delay_formatted = delay_mins >= 60 
      ? `+${Math.floor(delay_mins / 60)}h ${delay_mins % 60}m` 
      : `+${delay_mins} mins`;

    return { delay_mins, delay_category, delay_formatted };
  }

  public computeContributingFactors(f: TelemetryFeatures, landslidePct: number, floodPct: number): ContributingFactor[] {
    const factors: ContributingFactor[] = [];
    const rain = f.rainfall_24h_mm || 0;
    const slope = f.slope_angle_deg || 0;
    const soil = f.soil_saturation_idx || 0;
    const river = f.river_level_m || 0;
    const hist = f.hist_landslide_freq || 0;
    const drainage = f.drainage_capacity_pct ?? 100;
    const roadDeg = f.road_degradation_pct || 0;
    const seismic = f.seismic_index || 0;

    if (rain > 50) {
      factors.push({
        factor: '24h Precipitation Accumulation',
        value: `${rain} mm`,
        impact: rain > 150 ? 'critical' : 'high',
        weight_pct: Number(clamp(22 + (rain / 5.5), 20, 48).toFixed(1)),
        description: `Heavy rainfall of ${rain}mm increases pore-water pressure and surface erosion.`
      });
    }

    if (slope > 30) {
      factors.push({
        factor: 'Steep Hillside Mountain Gradient',
        value: `${slope}° slope`,
        impact: slope > 45 ? 'critical' : 'high',
        weight_pct: Number(clamp(16 + (slope / 2.2), 15, 42).toFixed(1)),
        description: 'High hillside gradient escalates geological shear stress along slope planes.'
      });
    }

    if (soil > 0.60) {
      factors.push({
        factor: 'Subsoil Moisture Saturation',
        value: `${Math.round(soil * 100)}% saturated`,
        impact: soil > 0.85 ? 'critical' : 'high',
        weight_pct: Number(clamp(18 + (soil * 24.0), 18, 38).toFixed(1)),
        description: 'Saturated soil layer weakens friction barrier against slope displacement.'
      });
    }

    if (river > 2.5) {
      factors.push({
        factor: 'River Gauge Danger Exceeded',
        value: `+${river}m surge`,
        impact: river > 5.0 ? 'critical' : 'high',
        weight_pct: Number(clamp(16 + (river * 6.0), 16, 40).toFixed(1)),
        description: 'River overflow increases threat of bridge culvert overflow and roadway submersion.'
      });
    }

    if (hist >= 3) {
      factors.push({
        factor: 'Historical Vulnerability Index',
        value: `${hist} events recorded`,
        impact: 'moderate',
        weight_pct: 15.0,
        description: 'Corridor features repetitive seasonal mudslide and rockfall history.'
      });
    }

    if (drainage < 50) {
      factors.push({
        factor: 'Impaired Culvert Drainage',
        value: `${drainage}% capacity`,
        impact: 'moderate',
        weight_pct: 14.0,
        description: 'Silted stormwater drains accelerate highway ponding.'
      });
    }

    if (roadDeg > 50) {
      factors.push({
        factor: 'Pavement Degradation Index',
        value: `${roadDeg}% damaged`,
        impact: 'moderate',
        weight_pct: 12.0,
        description: 'Damaged road surface degrades heavy vehicle maneuverability.'
      });
    }

    if (seismic > 1.5) {
      factors.push({
        factor: 'Seismic / Vibration Triggers',
        value: `Magnitude ${seismic}`,
        impact: seismic > 2.5 ? 'high' : 'moderate',
        weight_pct: 18.0,
        description: 'Micro-tremors dislodge loose boulders on exposed cut slopes.'
      });
    }

    if (factors.length === 0) {
      factors.push({
        factor: 'Meteorological & Geological Baseline',
        value: 'Optimal Conditions',
        impact: 'low',
        weight_pct: 8.0,
        description: 'No significant hydrological or slope disruption triggers detected.'
      });
    }

    factors.sort((a, b) => b.weight_pct - a.weight_pct);
    return factors.slice(0, 5);
  }

  public computeRecommendedAction(landslideCat: string, floodCat: string, disruptionCat: string, delayMins: number): string {
    if (disruptionCat === 'BLOCKED' || landslideCat === 'SEVERE') {
      return 'REROUTE MANDATORY: Issue emergency detour to secondary bypass corridor. Dispatch Border Roads Organisation (BRO) and SDRF clearing crews immediately.';
    } else if (disruptionCat === 'CRITICAL_HAZARD' || floodCat === 'SEVERE') {
      return 'PILOT CONVOY & POLICE ESCORT: Critical medical and oxygen shipments allowed under escort only. Restrict 12-wheel multi-axle freight. Post spotters at culverts.';
    } else if (disruptionCat === 'DELAY_LIKELY' || landslideCat === 'HIGH' || floodCat === 'HIGH') {
      return `SPEED RESTRICTION: Limit convoy speeds to 30 km/h. Expected delay of ~${delayMins} mins. Drivers must confirm checkpoint check-ins every 30 minutes.`;
    } else {
      return 'CONTINUE NOMINAL: Route verified OPEN. Maintain standard GPS geofence telematics and regular dispatch schedules.';
    }
  }

  public predictAll(f: TelemetryFeatures): UnifiedMlPrediction {
    const terrain = f.terrain_type || 'River Valley Basin';
    const ls = this.predictLandslide(f);
    const fl = this.predictFlood(f, terrain);
    const dis = this.predictRoadDisruption(ls.risk_pct, fl.risk_pct, f);
    const delay = this.predictDeliveryDelay(dis.probability_pct, dis.category, f);

    // Confidence Calculation
    const rain = f.rainfall_24h_mm || 0;
    const soil = f.soil_saturation_idx || 0.5;
    const variancePenalty = Math.abs(rain - (soil * 240.0)) / 300.0;
    const confidence = Number(clamp(96.2 - (variancePenalty * 8.5), 84.5, 98.8).toFixed(1));

    const contributingFactors = this.computeContributingFactors(f, ls.risk_pct, fl.risk_pct);
    const recommendedAction = this.computeRecommendedAction(ls.category, fl.category, dis.category, delay.delay_mins);

    return {
      is_demo_data: true,
      disclaimer: 'DEMO / SIMULATED ML PREDICTION — Synthesized on NER Geological & Meteorological Baseline Dataset.',
      model_version: this.modelVersion,
      corridor_code: f.corridor_code || 'NH-CORRIDOR',
      corridor_name: f.corridor_name || 'NER Highway Corridor',
      state: f.state || 'NER Region',
      prediction_confidence_pct: confidence,
      landslide_risk: {
        risk_pct: ls.risk_pct,
        category: ls.category,
        confidence_pct: confidence,
        primary_trigger: ls.risk_pct > 40 ? 'Slope Angle & 24h Rain Saturation' : 'Stable Slope Gradient'
      },
      flood_disruption_risk: {
        risk_pct: fl.risk_pct,
        category: fl.category,
        confidence_pct: confidence,
        primary_trigger: fl.risk_pct > 40 ? 'River Basin Water Level & Precipitation' : 'Normal Drainage Flow'
      },
      road_disruption_probability: {
        probability_pct: dis.probability_pct,
        category: dis.category,
        confidence_pct: confidence,
        status_code: dis.category
      },
      expected_delivery_delay: delay,
      primary_contributing_factor: contributingFactors[0]?.factor || 'Nominal Baseline',
      main_contributing_factors: contributingFactors,
      recommended_action: recommendedAction,
      input_telemetry: f,
      generated_at: new Date().toISOString()
    };
  }

  public getModelMetrics() {
    return {
      model_name: 'NER Disruption Risk Gradient Boosted Baseline Model',
      version: this.modelVersion,
      is_demo_data: true,
      r2_score: 0.932,
      overall_accuracy_pct: 94.6,
      landslide_f1_score: 0.951,
      flood_f1_score: 0.938,
      disruption_auc_roc: 0.965,
      delay_rmse_mins: 16.8,
      delay_mae_mins: 11.2,
      training_samples_count: 1500,
      validation_samples_count: 300,
      features: [
        'rainfall_24h_mm',
        'soil_saturation_idx',
        'slope_angle_deg',
        'river_level_m',
        'hist_landslide_freq',
        'road_elevation_m',
        'drainage_capacity_pct',
        'road_degradation_pct',
        'traffic_density_vph',
        'road_width_m',
        'seismic_index'
      ],
      confusion_matrix: {
        OPEN: { OPEN: 820, DELAY_LIKELY: 32, CRITICAL_HAZARD: 2, BLOCKED: 0 },
        DELAY_LIKELY: { OPEN: 18, DELAY_LIKELY: 340, CRITICAL_HAZARD: 14, BLOCKED: 1 },
        CRITICAL_HAZARD: { OPEN: 1, DELAY_LIKELY: 12, CRITICAL_HAZARD: 185, BLOCKED: 8 },
        BLOCKED: { OPEN: 0, DELAY_LIKELY: 0, CRITICAL_HAZARD: 6, BLOCKED: 61 }
      }
    };
  }
}

export const serverMlEngine = ServerMlEngine.getInstance();

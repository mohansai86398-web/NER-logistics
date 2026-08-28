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
  PriorityLevel,
  AiRouteRecommendation
} from '../types.js';
import { 
  SEED_USERS, 
  SEED_ROUTES, 
  SEED_VEHICLES, 
  SEED_DELIVERIES, 
  SEED_INCIDENTS, 
  SEED_PREDICTIONS, 
  SEED_ALERTS, 
  SEED_RELIEF_LOCATIONS, 
  INITIAL_DISASTER_STATE 
} from './seedData.js';

class MemoryDatabase {
  private users: UserProfile[] = [...SEED_USERS];
  private routes: HighwayRoute[] = JSON.parse(JSON.stringify(SEED_ROUTES));
  private vehicles: TrackedVehicle[] = JSON.parse(JSON.stringify(SEED_VEHICLES));
  private deliveries: EssentialDelivery[] = JSON.parse(JSON.stringify(SEED_DELIVERIES));
  private incidents: FieldIncidentReport[] = JSON.parse(JSON.stringify(SEED_INCIDENTS));
  private predictions: AiRiskPrediction[] = JSON.parse(JSON.stringify(SEED_PREDICTIONS));
  private alerts: SystemAlert[] = JSON.parse(JSON.stringify(SEED_ALERTS));
  private reliefLocations: ReliefLocation[] = JSON.parse(JSON.stringify(SEED_RELIEF_LOCATIONS));
  private disasterState: DisasterModeState = JSON.parse(JSON.stringify(INITIAL_DISASTER_STATE));

  constructor() {
    // Start background vehicle GPS interpolation and dynamic simulation
    this.startVehicleSimulation();
  }

  // --- Users & RBAC ---
  public getUsers(): UserProfile[] {
    return this.users;
  }

  public getUserById(id: string): UserProfile | undefined {
    return this.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string): UserProfile | undefined {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  // --- Routes & Health Scoring ---
  public getRoutes(): HighwayRoute[] {
    return this.routes;
  }

  public getRouteById(id: string): HighwayRoute | undefined {
    return this.routes.find(r => r.id === id);
  }

  public updateRoute(id: string, updates: Partial<HighwayRoute>): HighwayRoute | null {
    const idx = this.routes.findIndex(r => r.id === id);
    if (idx === -1) return null;
    this.routes[idx] = { ...this.routes[idx], ...updates };
    return this.routes[idx];
  }

  /**
   * Recalculates 0-100 Route Health Score dynamically based on:
   * Rainfall, Flood, Landslide, Road condition, Traffic, Historical incidents, Field verifications
   */
  public calculateRouteHealthScore(factors: HighwayRoute['factors']): number {
    // Weights sum to 1.00
    // Factor risk penalties: higher risk = lower health score
    const penalty = 
      (factors.rainfallRisk * 0.20) +
      (factors.floodRisk * 0.20) +
      (factors.landslideRisk * 0.25) +
      ((100 - factors.roadCondition) * 0.15) + // roadCondition: 100 is best, so 100-val is penalty
      (factors.traffic * 0.05) +
      (factors.historicalIncidents * 0.10) +
      ((100 - factors.fieldVerification) * 0.05); // low verification adds slight risk penalty

    const baseScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));
    // Accessibility cap
    return Math.min(baseScore, factors.currentAccessibility);
  }

  // --- Vehicles & Telematics ---
  public getVehicles(): TrackedVehicle[] {
    return this.vehicles;
  }

  public getVehicleById(id: string): TrackedVehicle | undefined {
    return this.vehicles.find(v => v.id === id);
  }

  public updateVehicle(id: string, updates: Partial<TrackedVehicle>): TrackedVehicle | null {
    const idx = this.vehicles.findIndex(v => v.id === id);
    if (idx === -1) return null;
    this.vehicles[idx] = { ...this.vehicles[idx], ...updates, lastPing: new Date().toISOString() };
    return this.vehicles[idx];
  }

  // --- Essential Deliveries ---
  public getDeliveries(): EssentialDelivery[] {
    return this.deliveries;
  }

  public getDeliveryById(id: string): EssentialDelivery | undefined {
    return this.deliveries.find(d => d.id === id);
  }

  public createDelivery(data: Omit<EssentialDelivery, 'id' | 'trackingCode' | 'dispatchTime'>): EssentialDelivery {
    const id = `del_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const prefix = data.priorityLevel === 'CRITICAL' ? 'NER-CRIT' : data.priorityLevel === 'HIGH' ? 'NER-HIGH' : 'NER-NORM';
    const trackingCode = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const newDelivery: EssentialDelivery = {
      ...data,
      id,
      trackingCode,
      dispatchTime: new Date().toISOString()
    };
    this.deliveries.unshift(newDelivery);

    // If critical or high, check if alert should be emitted
    if (data.priorityLevel === 'CRITICAL') {
      this.createAlert({
        alertType: 'Critical Supply Delay',
        severity: 'CRITICAL',
        title: `Priority Critical Dispatch: ${data.cargoName}`,
        message: `Dispatched to ${data.destinationFacility}. Tracking Code: ${trackingCode}. Route assigned: ${data.allocatedCorridorName}.`,
        affectedRouteId: data.allocatedCorridorId
      });
    }

    return newDelivery;
  }

  public updateDelivery(id: string, updates: Partial<EssentialDelivery>): EssentialDelivery | null {
    const idx = this.deliveries.findIndex(d => d.id === id);
    if (idx === -1) return null;
    this.deliveries[idx] = { ...this.deliveries[idx], ...updates };
    return this.deliveries[idx];
  }

  // --- Field Incidents & Offline Sync ---
  public getIncidents(): FieldIncidentReport[] {
    return this.incidents;
  }

  public createIncident(data: Omit<FieldIncidentReport, 'id' | 'createdAt'>): FieldIncidentReport {
    const id = `inc_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newIncident: FieldIncidentReport = {
      ...data,
      id,
      createdAt: new Date().toISOString()
    };
    this.incidents.unshift(newIncident);

    // If severity is severe or critical, create alert and update route health
    if (data.severity === 'Critical / Impassable' || data.severity === 'Severe') {
      this.createAlert({
        alertType: data.incidentType === 'Landslide' ? 'High Landslide Risk' : data.incidentType === 'Flood' ? 'Flood Surge' : 'Road Blocked',
        severity: 'CRITICAL',
        title: `Field Alert: ${data.incidentType} at ${data.locationName}`,
        message: `${data.description} Road Status: ${data.roadStatus}. Reported by: ${data.reportedByName}.`,
        affectedDistrict: data.district
      });

      // Find nearby route and reduce health score if applicable
      this.updateRoutesNearIncident(data.lat, data.lng, data.severity, data.roadStatus);
    }

    return newIncident;
  }

  public verifyIncident(id: string, verified: boolean): FieldIncidentReport | null {
    const idx = this.incidents.findIndex(i => i.id === id);
    if (idx === -1) return null;
    this.incidents[idx].verifiedByAdmin = verified;
    return this.incidents[idx];
  }

  public updateIncident(id: string, updates: Partial<FieldIncidentReport>): FieldIncidentReport | null {
    const idx = this.incidents.findIndex(i => i.id === id);
    if (idx === -1) return null;
    this.incidents[idx] = { ...this.incidents[idx], ...updates };
    return this.incidents[idx];
  }

  public syncOfflineBatch(reports: Omit<FieldIncidentReport, 'id' | 'createdAt'>[]): { syncedCount: number; incidents: FieldIncidentReport[] } {
    const results: FieldIncidentReport[] = [];
    for (const report of reports) {
      const created = this.createIncident({
        ...report,
        syncedFromOffline: true
      });
      results.push(created);
    }
    return { syncedCount: results.length, incidents: results };
  }

  private updateRoutesNearIncident(lat: number, lng: number, severity: string, roadStatus: string) {
    for (const route of this.routes) {
      // Check if incident is close to any waypoint
      let isNear = false;
      for (const [wLat, wLng] of route.waypoints) {
        const dLat = Math.abs(wLat - lat);
        const dLng = Math.abs(wLng - lng);
        if (dLat < 0.25 && dLng < 0.25) {
          isNear = true;
          break;
        }
      }

      if (isNear) {
        if (roadStatus === 'Completely Blocked') {
          route.status = 'blocked';
          route.criticalSupplyUsable = false;
          route.factors.currentAccessibility = 15;
          route.factors.landslideRisk = Math.min(100, route.factors.landslideRisk + 25);
        } else if (roadStatus === 'Single Lane Only' || severity === 'Severe') {
          if (route.status !== 'blocked') route.status = 'high_risk';
          route.factors.currentAccessibility = 45;
        }
        route.healthScore = this.calculateRouteHealthScore(route.factors);
      }
    }
  }

  // --- AI Predictions ---
  public getPredictions(): AiRiskPrediction[] {
    return this.predictions;
  }

  public getPredictionForRoute(routeId: string): AiRiskPrediction | undefined {
    return this.predictions.find(p => p.routeId === routeId);
  }

  // --- AI Route Recommendations ---
  public getRouteRecommendation(sourceRouteId: string, priorityLevel: PriorityLevel = 'CRITICAL'): AiRouteRecommendation | null {
    const sourceRoute = this.getRouteById(sourceRouteId);
    if (!sourceRoute) return null;

    // Find alternative
    const altRouteId = sourceRoute.alternativeRouteIds[0];
    const recommendedRoute = altRouteId ? this.getRouteById(altRouteId) : null;

    if (!recommendedRoute) {
      return {
        sourceRouteId: sourceRoute.id,
        sourceRouteName: sourceRoute.name,
        sourceRiskPct: 100 - sourceRoute.healthScore,
        sourceDurationMins: sourceRoute.currentDurationMins,
        sourceHealthScore: sourceRoute.healthScore,
        recommendedRouteId: sourceRoute.id,
        recommendedRouteName: sourceRoute.name,
        recommendedRiskPct: 100 - sourceRoute.healthScore,
        recommendedDurationMins: sourceRoute.currentDurationMins,
        recommendedHealthScore: sourceRoute.healthScore,
        timeDifferenceMins: 0,
        riskReductionPct: 0,
        recommendationTitle: 'No Certified Alternative Bypass Available',
        reasons: ['Currently operating on primary corridor. Proceed with high caution and patrol escort.'],
        explainabilityFactors: [],
        priorityConsideration: `Transporting ${priorityLevel} goods requires continuous field surveillance.`
      };
    }

    const sourceRisk = 100 - sourceRoute.healthScore;
    const recRisk = 100 - recommendedRoute.healthScore;
    const riskReduction = Math.max(0, sourceRisk - recRisk);
    const timeDiff = recommendedRoute.currentDurationMins - sourceRoute.typicalDurationMins;

    const reasons: string[] = [];
    const explainabilityFactors: { factor: string; benefit: string; impactScore: number }[] = [];

    if (sourceRoute.factors.landslideRisk > recommendedRoute.factors.landslideRisk) {
      const diff = sourceRoute.factors.landslideRisk - recommendedRoute.factors.landslideRisk;
      reasons.push(`${diff}% lower landslide hazard along the bypass corridor.`);
      explainabilityFactors.push({
        factor: 'Landslide Vulnerability Reduction',
        benefit: `Avoids steep unstable slopes (Risk reduced from ${sourceRoute.factors.landslideRisk}% to ${recommendedRoute.factors.landslideRisk}%)`,
        impactScore: diff
      });
    }

    if (sourceRoute.factors.floodRisk > recommendedRoute.factors.floodRisk) {
      const diff = sourceRoute.factors.floodRisk - recommendedRoute.factors.floodRisk;
      reasons.push(`${diff}% lower flood submergence probability.`);
      explainabilityFactors.push({
        factor: 'Flood Inundation Avoidance',
        benefit: `Traverses higher elevation ground away from river basin overflow`,
        impactScore: diff
      });
    }

    if (recommendedRoute.factors.fieldVerification >= 90) {
      reasons.push(`Road condition recently certified by Field Officers & Highway Patrol.`);
      explainabilityFactors.push({
        factor: 'Field Verification Recency',
        benefit: `Recent on-ground patrol inspection confirms roadbed integrity`,
        impactScore: 40
      });
    }

    reasons.push(
      timeDiff > 0 
        ? `Only +${timeDiff} minutes additional travel time for a +${riskReduction}% safety margin.`
        : `Faster transit time by ${Math.abs(timeDiff)} minutes due to clear flow.`
    );

    let priorityNote = '';
    if (priorityLevel === 'CRITICAL') {
      priorityNote = 'CRITICAL ESSENTIAL GOODS RULE: Medical Oxygen, Blood and Life-Saving Drugs MUST avoid high landslide zones (>50% risk) regardless of travel time difference.';
    } else if (priorityLevel === 'HIGH') {
      priorityNote = 'HIGH PRIORITY DISPATCH: Safe delivery of Food & Potable Water takes precedence over transit speed.';
    } else {
      priorityNote = 'NORMAL PRIORITY: Standard cargo may evaluate risk vs delay trade-off.';
    }

    return {
      sourceRouteId: sourceRoute.id,
      sourceRouteName: sourceRoute.name,
      sourceRiskPct: sourceRisk,
      sourceDurationMins: sourceRoute.currentDurationMins,
      sourceHealthScore: sourceRoute.healthScore,
      recommendedRouteId: recommendedRoute.id,
      recommendedRouteName: recommendedRoute.name,
      recommendedRiskPct: recRisk,
      recommendedDurationMins: recommendedRoute.currentDurationMins,
      recommendedHealthScore: recommendedRoute.healthScore,
      timeDifferenceMins: timeDiff,
      riskReductionPct: riskReduction,
      recommendationTitle: `Recommend Alternative: ${recommendedRoute.corridorCode} (${recommendedRoute.name})`,
      reasons,
      explainabilityFactors,
      priorityConsideration: priorityNote
    };
  }

  // --- Alerts ---
  public getAlerts(): SystemAlert[] {
    return this.alerts;
  }

  public createAlert(data: Omit<SystemAlert, 'id' | 'isActive' | 'acknowledged' | 'createdAt'>): SystemAlert {
    const id = `alt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newAlert: SystemAlert = {
      ...data,
      id,
      isActive: true,
      acknowledged: false,
      createdAt: new Date().toISOString()
    };
    this.alerts.unshift(newAlert);
    return newAlert;
  }

  public acknowledgeAlert(id: string): SystemAlert | null {
    const idx = this.alerts.findIndex(a => a.id === id);
    if (idx === -1) return null;
    this.alerts[idx].acknowledged = true;
    return this.alerts[idx];
  }

  // --- Relief & Hospitals ---
  public getReliefLocations(): ReliefLocation[] {
    return this.reliefLocations;
  }

  // --- Disaster Mode ---
  public getDisasterState(): DisasterModeState {
    // Dynamically calculate counters
    const blockedCount = this.routes.filter(r => r.status === 'blocked').length;
    const activeIncCount = this.incidents.filter(i => !i.resolvedAt).length;
    const critInTransit = this.deliveries.filter(d => d.priorityLevel === 'CRITICAL' && (d.status === 'in_transit' || d.status === 'rerouted')).length;
    const isolatedCamps = this.reliefLocations.filter(r => r.status === 'Critical Shortage' || r.status === 'Isolated / Cut Off').length;

    this.disasterState.blockedCorridorsCount = blockedCount;
    this.disasterState.activeIncidentsCount = activeIncCount;
    this.disasterState.criticalSupplyDeliveriesInTransit = critInTransit;
    this.disasterState.isolatedReliefCampsCount = isolatedCamps;

    return this.disasterState;
  }

  public toggleDisasterMode(activated: boolean, declaredBy: string, severity?: DisasterModeState['severityLevel']): DisasterModeState {
    this.disasterState.isActivated = activated;
    this.disasterState.declaredBy = declaredBy;
    this.disasterState.declarationTimestamp = activated ? new Date().toISOString() : null;
    if (severity) {
      this.disasterState.severityLevel = severity;
    }

    if (activated) {
      this.createAlert({
        alertType: 'Disaster Mode Triggered',
        severity: 'CRITICAL',
        title: `EMERGENCY DISASTER PROTOCOL ACTIVATED (${this.disasterState.severityLevel})`,
        message: `High-priority green corridors established for emergency medical and relief convoys across ${this.disasterState.affectedDistricts.length} districts. Non-essential freight restricted.`
      });
    }

    return this.getDisasterState();
  }

  // --- Analytics & Telemetry ---
  public getAnalyticsSummary(): AnalyticsSummary {
    const totalRoutes = this.routes.length;
    const openRoutes = this.routes.filter(r => r.status === 'open').length;
    const cautionRoutes = this.routes.filter(r => r.status === 'caution').length;
    const highRiskRoutes = this.routes.filter(r => r.status === 'high_risk').length;
    const blockedRoutes = this.routes.filter(r => r.status === 'blocked').length;
    
    const sumHealth = this.routes.reduce((acc, r) => acc + r.healthScore, 0);
    const averageHealthScore = totalRoutes > 0 ? Math.round(sumHealth / totalRoutes) : 100;

    const activeVehicles = this.vehicles.filter(v => v.status !== 'delivered').length;
    const activeDeliveries = this.deliveries.filter(d => d.status !== 'arrived').length;
    const criticalDeliveries = this.deliveries.filter(d => d.priorityLevel === 'CRITICAL' && d.status !== 'arrived').length;
    const unresolvedIncidents = this.incidents.filter(i => !i.resolvedAt).length;
    const criticalAlerts = this.alerts.filter(a => a.severity === 'CRITICAL' && a.isActive && !a.acknowledged).length;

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

  // --- Simulated Live GPS Telematics ---
  private startVehicleSimulation() {
    setInterval(() => {
      for (const vehicle of this.vehicles) {
        if (vehicle.status === 'stopped' || vehicle.status === 'delivered') continue;

        // Find current route waypoints
        const route = this.getRouteById(vehicle.routeId);
        if (!route || route.waypoints.length < 2) continue;

        // Apply slight GPS drift/movement along route path
        const randomFactor = (Math.random() - 0.48) * 0.003;
        const randomFactorLng = (Math.random() - 0.48) * 0.003;
        
        vehicle.currentLat = Number((vehicle.currentLat + randomFactor).toFixed(6));
        vehicle.currentLng = Number((vehicle.currentLng + randomFactorLng).toFixed(6));
        
        // Speed fluctuations based on terrain
        const baseSpeed = vehicle.vehicleType === 'Heavy Tanker' ? 35 : 48;
        vehicle.speedKmh = Math.max(15, Math.min(65, Math.round(baseSpeed + (Math.random() * 10 - 5))));
        
        // Decrement ETA slightly
        if (vehicle.etaMins > 5) {
          vehicle.etaMins -= 1;
        }

        vehicle.lastPing = new Date().toISOString();
      }
    }, 4000);
  }
}

export const db = new MemoryDatabase();

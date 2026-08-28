import React, { useState, useEffect } from 'react';
import { HighwayRoute, TrackedVehicle, FieldIncidentReport, ReliefLocation, AiRouteRecommendation } from '../types/index.js';
import { api } from '../api/client.js';
import { NerGisMap } from '../components/map/NerGisMap.js';
import { RouteHealthGauge } from '../components/intelligence/RouteHealthGauge.js';
import { RouteStatusBadge, PriorityBadge } from '../components/common/Badge.js';
import { 
  Map, 
  Layers, 
  Filter, 
  RefreshCw, 
  Navigation, 
  Truck, 
  AlertTriangle, 
  Hospital, 
  Info,
  ChevronRight,
  ShieldAlert,
  Clock,
  Compass,
  Sparkles,
  CloudRain,
  Mountain,
  Waves,
  Car
} from 'lucide-react';

interface GisMapPageProps {
  onSelectRouteForIntelligence: (route: HighwayRoute) => void;
  onSelectVehicleForTracking: (vehicle: TrackedVehicle) => void;
}

export const GisMapPage: React.FC<GisMapPageProps> = ({
  onSelectRouteForIntelligence,
  onSelectVehicleForTracking
}) => {
  const [routes, setRoutes] = useState<HighwayRoute[]>([]);
  const [vehicles, setVehicles] = useState<TrackedVehicle[]>([]);
  const [incidents, setIncidents] = useState<FieldIncidentReport[]>([]);
  const [reliefLocations, setReliefLocations] = useState<ReliefLocation[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<HighwayRoute | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<TrackedVehicle | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<FieldIncidentReport | null>(null);
  const [routeRecommendation, setRouteRecommendation] = useState<AiRouteRecommendation | null>(null);
  const [isLoadingRec, setIsLoadingRec] = useState<boolean>(false);
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = async () => {
    try {
      const [rData, vData, iData, relData] = await Promise.all([
        api.getRoutes(),
        api.getVehicles(),
        api.getIncidents(),
        api.getReliefLocations()
      ]);
      setRoutes(rData);
      setVehicles(vData);
      setIncidents(iData);
      setReliefLocations(relData);
      if (rData.length > 0 && !selectedRoute) {
        setSelectedRoute(rData[0]);
      }
    } catch (err) {
      console.error('Failed to load GIS data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Fetch AI Alternative Route recommendation whenever selectedRoute changes
  useEffect(() => {
    if (selectedRoute) {
      setIsLoadingRec(true);
      api.getRouteRecommendation(selectedRoute.id, 'CRITICAL')
        .then((res) => {
          if (res && res.recommendation) {
            setRouteRecommendation(res.recommendation);
          } else {
            setRouteRecommendation(null);
          }
        })
        .catch((err) => {
          console.error('Failed to get recommendation in GIS:', err);
          setRouteRecommendation(null);
        })
        .finally(() => {
          setIsLoadingRec(false);
        });
    }
  }, [selectedRoute]);

  const filteredRoutes = routes.filter(r => {
    if (stateFilter !== 'all' && !r.state.toLowerCase().includes(stateFilter.toLowerCase())) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    return true;
  });

  // Calculate expected delay based on normal vs current duration
  const getExpectedDelay = (route: HighwayRoute) => {
    // standard assumed 45km/h speed for mountain terrain
    const standardDurationMins = Math.round((route.distanceKm / 45) * 60);
    const delayMins = Math.max(0, route.currentDurationMins - standardDurationMins);
    if (delayMins === 0) return 'None (On Schedule)';
    const hours = Math.floor(delayMins / 60);
    const mins = delayMins % 60;
    return hours > 0 ? `+${hours}h ${mins}m delay` : `+${mins}m delay`;
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Tactical Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Map className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Tactical GIS Geospatial Command Workstation
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time highway layer vectoring, hazard topology, live satellite convoy positioning, and relief shelter telemetry.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All 8 NE States</option>
            <option value="Assam">Assam</option>
            <option value="Meghalaya">Meghalaya</option>
            <option value="Sikkim">Sikkim</option>
            <option value="Nagaland">Nagaland</option>
            <option value="Manipur">Manipur</option>
            <option value="Arunachal">Arunachal Pradesh</option>
            <option value="Mizoram">Mizoram</option>
            <option value="Tripura">Tripura</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Highway Statuses</option>
            <option value="open">Open Only</option>
            <option value="caution">Caution Only</option>
            <option value="high_risk">High Risk Only</option>
            <option value="blocked">Blocked / Closed Only</option>
          </select>

          <button
            onClick={loadData}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Refresh GIS Layers"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Map + Inspector Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left 8 Cols: Leaflet GIS Map */}
        <div className="xl:col-span-8">
          <NerGisMap
            routes={filteredRoutes}
            vehicles={vehicles}
            incidents={incidents}
            reliefLocations={reliefLocations}
            selectedRouteId={selectedRoute?.id}
            selectedVehicleId={selectedVehicle?.id}
            onSelectRoute={(r) => {
              setSelectedRoute(r);
              setSelectedVehicle(null);
              setSelectedIncident(null);
            }}
            onSelectVehicle={(v) => {
              setSelectedVehicle(v);
              setSelectedRoute(null);
              setSelectedIncident(null);
            }}
            onSelectIncident={(i) => {
              setSelectedIncident(i);
              setSelectedRoute(null);
              setSelectedVehicle(null);
            }}
            height="720px"
          />
        </div>

        {/* Right 4 Cols: Route Intelligence Panel & Tactical Inspector */}
        <div className="xl:col-span-4 space-y-4 max-h-[720px] overflow-y-auto pr-1">
          {/* Selected Route Intelligence Panel */}
          {selectedRoute && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-emerald-400 flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" /> ROUTE INTELLIGENCE
                </span>
                <RouteStatusBadge status={selectedRoute.status} size="sm" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-100">{selectedRoute.name}</h3>
                <div className="flex items-center justify-between text-xs text-slate-400 mt-0.5">
                  <span className="font-mono">{selectedRoute.corridorCode} • {selectedRoute.state}</span>
                  <span className="text-slate-300 font-semibold">{selectedRoute.distanceKm} km</span>
                </div>
              </div>

              {/* Health Score Gauge */}
              <RouteHealthGauge
                score={selectedRoute.healthScore}
                factors={selectedRoute.factors}
                size="sm"
              />

              {/* Explicit 6-Factor Risk Breakdown Grid */}
              <div className="grid grid-cols-2 gap-2 bg-slate-950/90 p-3 rounded-lg border border-slate-800 text-xs">
                {/* Flood Risk */}
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                    <Waves className="w-3.5 h-3.5 text-blue-400" />
                    <span>Flood Risk</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold font-mono text-slate-100">{selectedRoute.factors.floodRisk}%</span>
                    <span className={`text-[10px] px-1 rounded ${
                      selectedRoute.factors.floodRisk > 60 ? 'bg-red-950 text-red-300 font-bold' :
                      selectedRoute.factors.floodRisk > 30 ? 'bg-amber-950 text-amber-300' :
                      'bg-emerald-950 text-emerald-300'
                    }`}>
                      {selectedRoute.factors.floodRisk > 60 ? 'Severe' : selectedRoute.factors.floodRisk > 30 ? 'Moderate' : 'Low'}
                    </span>
                  </div>
                </div>

                {/* Landslide Risk */}
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                    <Mountain className="w-3.5 h-3.5 text-amber-400" />
                    <span>Landslide Risk</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold font-mono text-slate-100">{selectedRoute.factors.landslideRisk}%</span>
                    <span className={`text-[10px] px-1 rounded ${
                      selectedRoute.factors.landslideRisk > 60 ? 'bg-red-950 text-red-300 font-bold' :
                      selectedRoute.factors.landslideRisk > 30 ? 'bg-amber-950 text-amber-300' :
                      'bg-emerald-950 text-emerald-300'
                    }`}>
                      {selectedRoute.factors.landslideRisk > 60 ? 'Critical' : selectedRoute.factors.landslideRisk > 30 ? 'Elevated' : 'Safe'}
                    </span>
                  </div>
                </div>

                {/* Weather / Rainfall Risk */}
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                    <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Weather Risk</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold font-mono text-slate-100">{selectedRoute.factors.rainfallRisk}%</span>
                    <span className="text-[10px] text-cyan-400 font-mono">Precipitation</span>
                  </div>
                </div>

                {/* Traffic / Congestion */}
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] mb-1">
                    <Car className="w-3.5 h-3.5 text-orange-400" />
                    <span>Traffic & Road</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold font-mono text-slate-100">{selectedRoute.factors.traffic}%</span>
                    <span className="text-[10px] text-slate-400 font-mono">Road: {selectedRoute.factors.roadCondition}%</span>
                  </div>
                </div>

                {/* Expected Delay Banner */}
                <div className="col-span-2 p-2 rounded bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    Expected Transit Delay:
                  </span>
                  <span className="font-mono text-xs font-bold text-amber-300">
                    {getExpectedDelay(selectedRoute)}
                  </span>
                </div>
              </div>

              {/* Blockage Alert If present */}
              {selectedRoute.blockageReason && (
                <div className="p-2.5 rounded-lg bg-red-950/90 border border-red-500/40 text-red-300 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[11px] uppercase tracking-wide">Hazard Active</div>
                    <div className="text-[11px] mt-0.5">{selectedRoute.blockageReason}</div>
                  </div>
                </div>
              )}

              {/* Alternative Route Section */}
              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-300">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-indigo-400" /> RECOMMENDED ALTERNATIVE
                  </span>
                  {routeRecommendation && (
                    <span className="text-[10px] text-emerald-400 font-mono">
                      Health: {routeRecommendation.alternativeRoute.healthScore}/100
                    </span>
                  )}
                </div>

                {isLoadingRec ? (
                  <div className="text-[11px] text-slate-400 py-2 text-center animate-pulse">
                    Computing optimal bypass corridor...
                  </div>
                ) : routeRecommendation ? (
                  <div className="text-xs space-y-1.5">
                    <div className="font-semibold text-slate-200">
                      {routeRecommendation.alternativeRoute.name} ({routeRecommendation.alternativeRoute.corridorCode})
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Distance: <strong className="text-slate-200">{routeRecommendation.alternativeRoute.distanceKm} km</strong></span>
                      <span>Est. Duration: <strong className="text-slate-200">{Math.floor(routeRecommendation.alternativeRoute.currentDurationMins / 60)}h {routeRecommendation.alternativeRoute.currentDurationMins % 60}m</strong></span>
                    </div>
                    <p className="text-[11px] text-emerald-300 bg-emerald-950/40 p-1.5 rounded border border-emerald-500/20">
                      {routeRecommendation.explanation}
                    </p>
                    <button
                      onClick={() => {
                        const target = routes.find(r => r.id === routeRecommendation.alternativeRoute.id);
                        if (target) setSelectedRoute(target);
                      }}
                      className="w-full py-1.5 mt-1 bg-indigo-900/60 hover:bg-indigo-800/80 text-indigo-200 border border-indigo-500/30 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Compass className="w-3 h-3" />
                      <span>Switch to Alternative Corridor</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400">
                    {selectedRoute.status === 'open' 
                      ? 'Current route is operating safely. No rerouting needed.' 
                      : 'Alternative corridor analysis available in deep mode.'}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectRouteForIntelligence(selectedRoute)}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all"
              >
                <span>Open Full Health Simulator & AI Rerouting</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Selected Vehicle Telemetry Card */}
          {selectedVehicle && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-cyan-400 flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" /> VEHICLE TELEMETRY
                </span>
                <PriorityBadge priority={selectedVehicle.cargo.priority} size="sm" />
              </div>

              <div>
                <h3 className="text-sm font-bold font-mono text-slate-100">{selectedVehicle.registrationNumber}</h3>
                <p className="text-xs text-slate-300 font-semibold">{selectedVehicle.cargo.name}</p>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs space-y-1.5 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Driver:</span>
                  <span className="text-slate-200">{selectedVehicle.driverName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Speed:</span>
                  <span className="font-mono text-emerald-400 font-bold">{selectedVehicle.speedKmh} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ETA:</span>
                  <span className="font-mono text-slate-200">{Math.round(selectedVehicle.etaMins / 60)}h {selectedVehicle.etaMins % 60}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Destination:</span>
                  <span className="text-slate-200 font-medium">{selectedVehicle.destination}</span>
                </div>
              </div>

              <button
                onClick={() => onSelectVehicleForTracking(selectedVehicle)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-colors"
              >
                <Truck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Track Convoy in Real-Time</span>
              </button>
            </div>
          )}

          {/* Quick List of Corridors */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider px-1">
              Active Corridors ({filteredRoutes.length})
            </h4>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {filteredRoutes.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setSelectedRoute(r);
                    setSelectedVehicle(null);
                    setSelectedIncident(null);
                  }}
                  className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition-colors border ${
                    selectedRoute?.id === r.id
                      ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="truncate mr-2">
                    <div className="font-bold truncate">{r.corridorCode}</div>
                    <div className="text-[10px] text-slate-400 truncate">{r.name}</div>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    r.healthScore >= 75 ? 'bg-emerald-950 text-emerald-300' :
                    r.healthScore >= 50 ? 'bg-amber-950 text-amber-300' :
                    'bg-red-950 text-red-300'
                  }`}>
                    {r.healthScore}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

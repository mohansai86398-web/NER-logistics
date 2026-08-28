import React, { useState, useEffect } from 'react';
import { 
  HighwayRoute, 
  TrackedVehicle, 
  EssentialDelivery, 
  FieldIncidentReport, 
  ReliefLocation, 
  AnalyticsSummary 
} from '../types/index.js';
import { api } from '../api/client.js';
import { NerGisMap } from '../components/map/NerGisMap.js';
import { 
  Activity, 
  Route as RouteIcon, 
  Truck, 
  PackageCheck, 
  AlertOctagon, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  TrendingUp,
  Flame,
  Hospital,
  CloudSun,
  Droplets,
  Wind,
  Eye,
  GitCompare,
  Sparkles,
  ShieldCheck,
  MapPin,
  ChevronDown,
  Bell,
  AlertTriangle,
  Building2,
  Navigation
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext.js';
import { 
  REGIONAL_WEATHER_DATA, 
  ROUTE_COMPARISONS, 
  LIVE_VEHICLE_TRACKS,
  RegionalWeatherCity,
  RouteComparisonOption
} from '../data/infrastructureData.js';

interface DashboardPageProps {
  onNavigate: (page: string) => void;
  onSelectRoute: (route: HighwayRoute) => void;
  onSelectVehicle: (vehicle: TrackedVehicle) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onSelectRoute,
  onSelectVehicle
}) => {
  const { isDisasterMode, disasterState } = useDisaster();

  const [routes, setRoutes] = useState<HighwayRoute[]>([]);
  const [vehicles, setVehicles] = useState<TrackedVehicle[]>([]);
  const [deliveries, setDeliveries] = useState<EssentialDelivery[]>([]);
  const [incidents, setIncidents] = useState<FieldIncidentReport[]>([]);
  const [reliefLocations, setReliefLocations] = useState<ReliefLocation[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedRoute, setSelectedRoute] = useState<HighwayRoute | null>(null);

  // Weather Widget State
  const [selectedWeatherCity, setSelectedWeatherCity] = useState<RegionalWeatherCity>(REGIONAL_WEATHER_DATA[0]);

  // Route Comparison Matrix State
  const [selectedPairIndex, setSelectedPairIndex] = useState<number>(0);
  const currentPair = ROUTE_COMPARISONS[selectedPairIndex];
  const [selectedOption, setSelectedOption] = useState<RouteComparisonOption>(currentPair.routes[0]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rData, vData, dData, iData, relData, sumData] = await Promise.all([
          api.getRoutes(),
          api.getVehicles(),
          api.getDeliveries(),
          api.getIncidents(),
          api.getReliefLocations(),
          api.getAnalyticsSummary()
        ]);

        setRoutes(rData);
        setVehicles(vData);
        setDeliveries(dData);
        setIncidents(iData);
        setReliefLocations(relData);
        setSummary(sumData);
        if (rData.length > 0) {
          setSelectedRoute(rData[0]);
        }
      } catch (err) {
        console.error('Dashboard data load error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  const handlePairChange = (idx: number) => {
    setSelectedPairIndex(idx);
    setSelectedOption(ROUTE_COMPARISONS[idx].routes[0]);
  };

  if (isLoading && routes.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Activity className="w-8 h-8 text-emerald-400 animate-spin" />
          <span className="text-sm font-semibold tracking-wider uppercase font-mono">
            Initializing NER Command Telemetry...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Executive Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
              REAL-TIME NER SITUATION ROOM
            </span>
            {isDisasterMode && (
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/50 flex items-center gap-1 animate-pulse">
                <Flame className="w-3 h-3 text-red-400" /> DISASTER PROTOCOL
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            North Eastern Region Command Overview
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Comprehensive surveillance of 8 State lifelines, essential relief convoys, and automated hazard forecasting.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('incidents')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <AlertOctagon className="w-3.5 h-3.5 text-amber-400" />
            <span>Field Report +</span>
          </button>
          <button
            onClick={() => onNavigate('deliveries')}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Dispatch Supply</span>
          </button>
        </div>
      </div>

      {/* Top 8 Metric Ribbon (Matching Reference Design) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* Total Routes */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">TOTAL ROUTES</span>
            <RouteIcon className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">128</div>
          <div className="text-[10px] text-slate-400 mt-0.5 font-medium">Monitored</div>
        </div>

        {/* Open Routes */}
        <div className="bg-slate-900 border border-emerald-500/20 rounded-xl p-3 shadow-lg bg-emerald-950/10">
          <div className="flex items-center justify-between text-emerald-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">OPEN ROUTES</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300">94</div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5 font-medium">73.4%</div>
        </div>

        {/* Blocked Routes */}
        <div className="bg-slate-900 border border-red-500/30 rounded-xl p-3 shadow-lg bg-red-950/20">
          <div className="flex items-center justify-between text-red-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">BLOCKED ROUTES</span>
            <AlertOctagon className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="text-xl font-bold font-mono text-red-300">15</div>
          <div className="text-[10px] text-red-400/80 mt-0.5 font-bold animate-pulse">11.7%</div>
        </div>

        {/* High Risk Routes */}
        <div className="bg-slate-900 border border-orange-500/30 rounded-xl p-3 shadow-lg bg-orange-950/10">
          <div className="flex items-center justify-between text-orange-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">HIGH RISK ROUTES</span>
            <TrendingUp className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="text-xl font-bold font-mono text-orange-300">19</div>
          <div className="text-[10px] text-orange-400/80 mt-0.5 font-medium">14.8%</div>
        </div>

        {/* Vehicles Active */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between text-cyan-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">VEHICLES ACTIVE</span>
            <Truck className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-cyan-300">46</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Live Tracking</div>
        </div>

        {/* Deliveries Today */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">DELIVERIES TODAY</span>
            <PackageCheck className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">32</div>
          <div className="text-[10px] text-slate-400 mt-0.5">In Transit</div>
        </div>

        {/* Alerts */}
        <div className="bg-slate-900 border border-red-500/20 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between text-red-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">ALERTS</span>
            <Bell className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="text-xl font-bold font-mono text-red-400">5</div>
          <div className="text-[10px] text-red-400 mt-0.5 font-semibold">Requires Attention</div>
        </div>

        {/* Avg Route Health */}
        <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-3 shadow-lg bg-gradient-to-br from-slate-900 to-emerald-950/40">
          <div className="flex items-center justify-between text-emerald-400 text-xs mb-1">
            <span className="font-bold text-[10px] uppercase tracking-wider">AVG ROUTE HEALTH</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold font-mono text-emerald-300">78/100</div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5 font-medium">Good</div>
        </div>
      </div>

      {/* Main Grid: GIS Map (Left) + 3 Control Cards (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Tactical GIS Interactive Map (approx 7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" /> Tactical GIS Canvas
              </span>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                Assam • Meghalaya • Sikkim • Arunachal • Manipur • Mizoram • Nagaland • Tripura
              </span>
            </div>
            <button
              onClick={() => onNavigate('map')}
              className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold flex items-center gap-1"
            >
              <span>Full Screen Workstation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <NerGisMap
            routes={routes}
            vehicles={vehicles}
            incidents={incidents}
            reliefLocations={reliefLocations}
            selectedRouteId={selectedRoute?.id}
            onSelectRoute={(r) => {
              setSelectedRoute(r);
              onSelectRoute(r);
            }}
            onSelectVehicle={onSelectVehicle}
            height="520px"
          />
        </div>

        {/* Right Column: 3 Critical Overview Cards (approx 5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: UPCOMING ALERTS / LIVE ALERTS */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-red-400" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-100 font-mono">
                  Live Alerts
                </h3>
              </div>
              <button
                onClick={() => onNavigate('alerts')}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                View All Alerts &rarr;
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-200">Heavy Rainfall Alert</div>
                  <div className="text-[11px] text-slate-400">Assam, Meghalaya • 2 hrs ago</div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30">
                  Moderate
                </span>
              </div>

              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-red-500/30 bg-red-950/10 flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-red-200">Road Blockage Reported</div>
                  <div className="text-[11px] text-slate-400">NH-06, Jiribam - Imphal • 45 min ago</div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/50 font-bold">
                  High
                </span>
              </div>

              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-200">Landslide Risk</div>
                  <div className="text-[11px] text-slate-400">Mizoram, Aizawl District • 1 hr ago</div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30">
                  Moderate
                </span>
              </div>

              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-red-500/30 bg-red-950/10 flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-red-200">Flood Warning</div>
                  <div className="text-[11px] text-slate-400">Brahmaputra Basin, Assam • 30 min ago</div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/50 font-bold">
                  High
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: WEATHER OVERVIEW */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-100 font-mono">
                  Weather Overview
                </h3>
              </div>
              {/* City selector dropdown */}
              <select
                value={selectedWeatherCity.city}
                onChange={(e) => {
                  const found = REGIONAL_WEATHER_DATA.find(c => c.city === e.target.value);
                  if (found) setSelectedWeatherCity(found);
                }}
                className="bg-slate-950 border border-slate-700 rounded-md px-2 py-0.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-cyan-500"
              >
                {REGIONAL_WEATHER_DATA.map(c => (
                  <option key={c.city} value={c.city}>{c.city} ({c.state})</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between bg-slate-950/70 p-3 rounded-lg border border-slate-800">
              <div>
                <div className="text-2xl font-extrabold text-white font-mono">{selectedWeatherCity.temperatureC}°C</div>
                <div className="text-xs text-slate-300 font-medium">{selectedWeatherCity.condition}</div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-right text-xs font-mono">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Humidity</div>
                  <div className="font-bold text-slate-200">{selectedWeatherCity.humidityPct}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Wind</div>
                  <div className="font-bold text-slate-200">{selectedWeatherCity.windSpeedKmh} km/h</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Visibility</div>
                  <div className="font-bold text-slate-200">{selectedWeatherCity.visibilityKm} km</div>
                </div>
              </div>
            </div>

            {/* 4-Day Forecast strip */}
            <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
              {selectedWeatherCity.forecastDays.map((f, fIdx) => (
                <div key={fIdx} className="bg-slate-950/60 p-1.5 rounded border border-slate-800 text-[11px]">
                  <div className="font-bold text-slate-400">{f.day}</div>
                  <div className="font-mono text-white font-semibold mt-0.5">{f.tempHigh}°/{f.tempLow}°</div>
                  <div className="text-[10px] text-cyan-400 font-mono">{f.precipitationChance}% rain</div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: VEHICLE TRACKING (LIVE) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-100 font-mono">
                  Vehicle Tracking (Live)
                </h3>
              </div>
              <button
                onClick={() => onNavigate('vehicles')}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
              >
                View All Vehicles &rarr;
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {LIVE_VEHICLE_TRACKS.map((v) => (
                <div
                  key={v.id}
                  className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 flex items-center justify-between gap-2 hover:border-slate-700 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-200">{v.registration}</span>
                      <span className="text-[11px] text-slate-300 truncate font-medium">{v.cargoType}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Route: <span className="text-slate-300">{v.route}</span> • Speed: <span className="font-mono text-emerald-400">{v.speedKmh} km/h</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 shrink-0 font-semibold">
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split Layout: Route Comparison Matrix & AI Route Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Bottom (approx 7 cols): ROUTE COMPARISON MATRIX */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-slate-100 uppercase tracking-wider font-mono">
                Route Comparison Matrix
              </h3>
            </div>
            
            {/* Origin -> Destination Selector */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-mono px-1">Corridor:</span>
              <select
                value={selectedPairIndex}
                onChange={(e) => handlePairChange(Number(e.target.value))}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-xs text-white font-semibold focus:outline-none"
              >
                {ROUTE_COMPARISONS.map((pair, idx) => (
                  <option key={idx} value={idx}>
                    {pair.origin} &rarr; {pair.destination}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[10px] text-slate-400 uppercase bg-slate-950/70 font-mono border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Route Option</th>
                  <th className="py-2.5 px-3">Distance</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Risk Score</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {currentPair.routes.map((r) => {
                  const isSelected = selectedOption.id === r.id;
                  const isBest = r.recommendationBadge === 'Best Route';
                  const isAvoid = r.recommendationBadge === 'Avoid';

                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedOption(r)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-slate-800/80 text-white font-semibold' : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="font-sans font-bold text-slate-100">{r.name}</div>
                        <div className="text-[10px] text-slate-400 font-sans">{r.via}</div>
                      </td>
                      <td className="py-3 px-3">{r.distanceKm} km</td>
                      <td className="py-3 px-3">{r.durationFormatted}</td>
                      <td className="py-3 px-3">
                        <span className={`font-bold ${
                          r.riskScore < 30 ? 'text-emerald-400' :
                          r.riskScore < 60 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {r.riskScore}/100
                        </span>
                      </td>
                      <td className="py-3 px-3 font-sans">{r.statusCategory}</td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          isBest ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' :
                          isAvoid ? 'bg-red-950 text-red-300 border border-red-500/40' :
                          'bg-amber-950 text-amber-300 border border-amber-500/40'
                        }`}>
                          {r.recommendationBadge}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-400">Click any route row above to inspect AI evaluation</span>
            <button
              onClick={() => onNavigate('comparison')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              <span>View Full Comparison Matrix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Bottom (approx 5 cols): AI ROUTE RECOMMENDATION */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-100 font-mono">
                  AI Route Recommendation
                </h3>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold">
              {selectedOption.recommendationBadge}
            </span>
          </div>

          {/* Highlight Name */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-400">Recommended Route:</div>
            <div className="text-base font-bold text-white flex items-center gap-2">
              <span>{selectedOption.name}</span>
              <span className="text-xs text-emerald-400 font-mono font-normal">({selectedOption.via})</span>
            </div>
          </div>

          {/* 4 Metric Badges */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800/80">
              <div className="text-[10px] text-slate-400">Distance</div>
              <div className="text-sm font-bold text-white mt-0.5">{selectedOption.distanceKm} km</div>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800/80">
              <div className="text-[10px] text-slate-400">Estimated Duration</div>
              <div className="text-sm font-bold text-white mt-0.5">{selectedOption.durationFormatted}</div>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800/80">
              <div className="text-[10px] text-slate-400">Risk Score</div>
              <div className="text-sm font-bold text-emerald-400 mt-0.5">{selectedOption.riskScore}/100 (Low Risk)</div>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800/80">
              <div className="text-[10px] text-slate-400">Reliability</div>
              <div className="text-sm font-bold text-cyan-400 mt-0.5">{selectedOption.reliabilityPct}%</div>
            </div>
          </div>

          {/* Why This Route */}
          <div className="space-y-1.5 text-xs">
            <div className="font-bold text-slate-200">Why this route?</div>
            <div className="space-y-1">
              {selectedOption.whyPoints.map((point, idx) => (
                <div key={idx} className="flex items-start gap-2 text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> ISRO & NDRF Terrain Verified
            </span>
            <button
              onClick={() => onNavigate('routes')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Open Corridor Details &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Universal Bottom Footer (Matching Reference Layout) */}
      <footer className="pt-6 pb-2 border-t border-slate-800/80 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span>Data Source:</span>
          <span className="font-mono text-slate-300">Govt. of India | MoRTH | IMD | NDRF | ISRO | OSM</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Last Updated: 28-08-2026 11:12 AM
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">© 2026 NER Smart Logistics. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

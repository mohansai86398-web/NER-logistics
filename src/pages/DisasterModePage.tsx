import React, { useState, useEffect, useMemo } from 'react';
import { useDisaster } from '../context/DisasterContext.js';
import { useAlerts } from '../context/AlertContext.js';
import { useAuth } from '../context/AuthContext.js';
import { 
  HighwayRoute, 
  TrackedVehicle, 
  EssentialDelivery, 
  FieldIncidentReport, 
  ReliefLocation, 
  AiRouteRecommendation,
  CargoCategory,
  DisasterModeState
} from '../types/index.js';
import { api } from '../api/client.js';
import { NerGisMap } from '../components/map/NerGisMap.js';
import { 
  ShieldAlert, 
  Flame, 
  Hospital, 
  AlertTriangle, 
  Users, 
  Package, 
  Navigation, 
  Activity, 
  Zap, 
  PhoneCall, 
  Radio, 
  Volume2, 
  VolumeX, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Truck, 
  ShieldCheck, 
  Filter, 
  RefreshCw, 
  ArrowRight, 
  Send, 
  Thermometer, 
  Shield, 
  AlertCircle, 
  Sliders, 
  FileText,
  Info,
  Check,
  X
} from 'lucide-react';

export const DisasterModePage: React.FC = () => {
  const { isDisasterMode, toggleDisasterMode, disasterState, refreshDisasterState } = useDisaster();
  const { alerts, acknowledgeAlert } = useAlerts();
  const { currentUser } = useAuth();

  // Core Data States
  const [routes, setRoutes] = useState<HighwayRoute[]>([]);
  const [vehicles, setVehicles] = useState<TrackedVehicle[]>([]);
  const [deliveries, setDeliveries] = useState<EssentialDelivery[]>([]);
  const [incidents, setIncidents] = useState<FieldIncidentReport[]>([]);
  const [reliefLocations, setReliefLocations] = useState<ReliefLocation[]>([]);
  const [recommendations, setRecommendations] = useState<AiRouteRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Active Tab & Filters
  const [activeTab, setActiveTab] = useState<'map' | 'districts' | 'routes' | 'deliveries' | 'hospitals' | 'incidents' | 'recommendations'>('map');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedCargoCategory, setSelectedCargoCategory] = useState<string>('ALL');
  const [routeFilter, setRouteFilter] = useState<'ALL' | 'BLOCKED' | 'HIGH_RISK' | 'GREEN_CORRIDOR'>('ALL');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Action State Feedback
  const [actionMessage, setActionMessage] = useState<{ title: string; desc: string; type: 'success' | 'warning' } | null>(null);
  const [dispatchModalOpen, setDispatchModalOpen] = useState<boolean>(false);
  const [selectedReliefTarget, setSelectedReliefTarget] = useState<ReliefLocation | null>(null);
  const [dispatchSupplyType, setDispatchSupplyType] = useState<CargoCategory>('Oxygen Cylinders');
  const [dispatchQuantity, setDispatchQuantity] = useState<string>('50 D-Type Cylinders');

  // Load all emergency telemetry
  const loadData = async () => {
    try {
      setIsRefreshing(true);
      const [rData, vData, dData, iData, relData] = await Promise.all([
        api.getRoutes(),
        api.getVehicles(),
        api.getDeliveries(),
        api.getIncidents(),
        api.getReliefLocations()
      ]);
      setRoutes(rData);
      setVehicles(vData);
      setDeliveries(dData);
      setIncidents(iData);
      setReliefLocations(relData);

      // Fetch AI route recommendations for blocked or high-risk routes
      const highRiskOrBlocked = rData.filter(r => r.status === 'blocked' || r.status === 'high_risk');
      const recPromises = highRiskOrBlocked.map(r => api.getRouteRecommendation(r.id, 'CRITICAL').catch(() => null));
      const recResults = await Promise.all(recPromises);
      const validRecs = recResults
        .filter((res): res is { isDemoData: boolean; recommendation: AiRouteRecommendation } => res !== null && !!res.recommendation)
        .map(res => res.recommendation);
      setRecommendations(validRecs);
    } catch (err) {
      console.error('Failed to load emergency command center data:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Web Audio alert beep on critical state toggle
  const playSirenBeep = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio playback not permitted without user gesture');
    }
  };

  const handleToggleDisaster = async (activate: boolean) => {
    playSirenBeep();
    await toggleDisasterMode(activate, activate ? 'LEVEL 2: DISTRICT EMERGENCY' : undefined);
    setActionMessage({
      title: activate ? 'DISASTER MODE ACTIVATED' : 'DISASTER MODE DEACTIVATED',
      desc: activate 
        ? 'Emergency Green Corridors prioritized. Essential supply convoys routed to high-readiness detours.' 
        : 'Operations normalized to standard freight monitoring.',
      type: activate ? 'warning' : 'success'
    });
    setTimeout(() => setActionMessage(null), 6000);
  };

  const handleSeverityChange = async (severity: DisasterModeState['severityLevel']) => {
    if (!isDisasterMode) return;
    await toggleDisasterMode(true, severity);
    setActionMessage({
      title: `SEVERITY UPDATED: ${severity}`,
      desc: 'NDMA & NER disaster matrix broadcasted to all checkpoints and field officers.',
      type: 'warning'
    });
    setTimeout(() => setActionMessage(null), 5000);
  };

  const handleEnforceEmergencyDetour = async (rec: AiRouteRecommendation) => {
    // Reroute active vehicles on source route to recommended corridor
    const vehiclesOnSource = vehicles.filter(v => v.routeId === rec.sourceRouteId);
    let count = 0;
    for (const v of vehiclesOnSource) {
      try {
        await api.rerouteVehicle(v.id, rec.recommendedRouteName, rec.recommendedRouteId, `Emergency Detour: Avoid ${rec.sourceRouteName}`);
        count++;
      } catch (err) {
        console.error('Reroute error:', err);
      }
    }
    setActionMessage({
      title: 'EMERGENCY DETOUR ENFORCED',
      desc: `${count > 0 ? `${count} convoy(s)` : 'Lifeline convoys'} redirected to ${rec.recommendedRouteName}. Expected safety improvement: +${rec.riskReductionPct}%.`,
      type: 'success'
    });
    loadData();
    setTimeout(() => setActionMessage(null), 6000);
  };

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReliefTarget) return;

    try {
      await api.createDelivery({
        cargoName: `${dispatchSupplyType} (${dispatchQuantity})`,
        category: dispatchSupplyType,
        priorityLevel: 'CRITICAL',
        origin: 'Guwahati Regional Disaster Supply Depot',
        destinationFacility: selectedReliefTarget.name,
        destinationDistrict: selectedReliefTarget.district,
        state: selectedReliefTarget.state,
        status: 'dispatched',
        temperatureSensitive: dispatchSupplyType === 'Medicines',
        allocatedCorridorId: 'rt_alt_gwh_haflong_sil',
        allocatedCorridorName: 'Guwahati - Lumding - Haflong Bypass (Emergency Green Corridor)',
        notes: `Emergency Lifeline Dispatch approved by ${currentUser.name} (${currentUser.designation}).`,
        reliefConsignee: selectedReliefTarget.contactOfficer
      });

      setDispatchModalOpen(false);
      setActionMessage({
        title: 'EMERGENCY CONVOY DISPATCHED',
        desc: `High-priority transport of ${dispatchSupplyType} initiated for ${selectedReliefTarget.name}. Police green corridor escort requested.`,
        type: 'success'
      });
      loadData();
      setTimeout(() => setActionMessage(null), 6000);
    } catch (err) {
      console.error('Failed to dispatch supply:', err);
    }
  };

  // Filtered lists
  const blockedRoutes = useMemo(() => routes.filter(r => r.status === 'blocked'), [routes]);
  const highRiskRoutes = useMemo(() => routes.filter(r => r.status === 'high_risk'), [routes]);
  const greenCorridors = useMemo(() => routes.filter(r => r.criticalSupplyUsable && r.status === 'open'), [routes]);

  const filteredRoutes = useMemo(() => {
    return routes.filter(r => {
      if (routeFilter === 'BLOCKED') return r.status === 'blocked';
      if (routeFilter === 'HIGH_RISK') return r.status === 'high_risk';
      if (routeFilter === 'GREEN_CORRIDOR') return r.criticalSupplyUsable && r.status === 'open';
      return true;
    });
  }, [routes, routeFilter]);

  const criticalDeliveries = useMemo(() => {
    return deliveries.filter(d => {
      const isCriticalOrHigh = d.priorityLevel === 'CRITICAL' || d.priorityLevel === 'HIGH';
      const matchesCategory = selectedCargoCategory === 'ALL' || d.category === selectedCargoCategory;
      const matchesDistrict = selectedDistrict === 'ALL' || d.destinationDistrict.toLowerCase().includes(selectedDistrict.toLowerCase());
      return isCriticalOrHigh && matchesCategory && matchesDistrict;
    });
  }, [deliveries, selectedCargoCategory, selectedDistrict]);

  const filteredHospitals = useMemo(() => {
    return reliefLocations.filter(loc => {
      if (selectedDistrict === 'ALL') return true;
      return loc.district.toLowerCase().includes(selectedDistrict.toLowerCase()) || loc.name.toLowerCase().includes(selectedDistrict.toLowerCase());
    });
  }, [reliefLocations, selectedDistrict]);

  const totalOxygenCylinders = reliefLocations.reduce((sum, r) => sum + r.oxygenCylindersAvailable, 0);
  const totalShelterCapacity = reliefLocations.reduce((sum, r) => sum + r.capacityPersons, 0);
  const totalShelterOccupancy = reliefLocations.reduce((sum, r) => sum + r.currentOccupancy, 0);
  const criticalShortageHospitals = reliefLocations.filter(r => r.status === 'Critical Shortage');

  return (
    <div className={`space-y-6 transition-colors duration-300 ${isDisasterMode ? 'text-slate-100' : 'text-slate-200'}`}>
      
      {/* ACTION BANNER / TOAST FEEDBACK */}
      {actionMessage && (
        <div className={`p-4 rounded-xl border flex items-start justify-between gap-3 shadow-2xl animate-in slide-in-from-top-4 duration-200 ${
          actionMessage.type === 'warning'
            ? 'bg-red-950 border-red-500/80 text-red-100 ring-2 ring-red-500/40'
            : 'bg-emerald-950 border-emerald-500/80 text-emerald-100'
        }`}>
          <div className="flex items-center gap-3">
            <ShieldAlert className={`w-6 h-6 shrink-0 ${actionMessage.type === 'warning' ? 'text-red-400 animate-bounce' : 'text-emerald-400'}`} />
            <div>
              <h4 className="font-extrabold text-sm tracking-wide">{actionMessage.title}</h4>
              <p className="text-xs opacity-90">{actionMessage.desc}</p>
            </div>
          </div>
          <button onClick={() => setActionMessage(null)} className="p-1 hover:bg-white/10 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* EMERGENCY COMMAND CENTER (EOC) MASTER HERO */}
      <div className={`relative overflow-hidden rounded-2xl border transition-all duration-500 ${
        isDisasterMode
          ? 'bg-gradient-to-br from-red-950 via-slate-950 to-red-950/70 border-red-500/80 shadow-2xl shadow-red-950/90 ring-1 ring-red-500/50'
          : 'bg-slate-900 border-slate-800 shadow-xl'
      }`}>
        {/* Ambient Warning Radar background for disaster mode */}
        {isDisasterMode && (
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 animate-pulse" />
        )}

        <div className="relative p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            {/* Left: Emblem & Status Title */}
            <div className="flex items-start gap-4">
              <div className={`p-4 rounded-2xl shrink-0 shadow-xl border ${
                isDisasterMode 
                  ? 'bg-red-600 text-white border-red-300 ring-4 ring-red-500/40 animate-pulse' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                <ShieldAlert className="w-9 h-9" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[11px] font-extrabold font-mono px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    isDisasterMode 
                      ? 'bg-red-500 text-white shadow-md animate-radar' 
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {isDisasterMode ? 'WAR ROOM ACTIVE • RED PROTOCOL' : 'STANDBY PROTOCOL'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                    <Radio className={`w-3.5 h-3.5 ${isDisasterMode ? 'text-red-400 animate-pulse' : 'text-slate-500'}`} />
                    NDMA & NER State Disaster Management Centers
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
                  <span>Emergency Disaster Command Center</span>
                  {isDisasterMode && (
                    <span className="inline-block w-3 h-3 rounded-full bg-red-500 animate-ping" />
                  )}
                </h1>

                <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                  {isDisasterMode ? (
                    <span>
                      <strong className="text-red-300">DISASTER PROTOCOLS ENFORCED:</strong> Non-essential freight is suspended. Green corridors are locked for <strong className="text-white">Medical Oxygen, Plasma, Critical Pharmaceuticals, and Food Rations</strong>. Automated AI bypass routes are prioritized.
                    </span>
                  ) : (
                    <span>
                      Disaster operations are currently in <strong className="text-slate-200">STANDBY MODE</strong>. Activate Disaster Mode during major floods, hill landslides, or regional emergencies to unlock emergency green corridors and prioritize life-saving cargo.
                    </span>
                  )}
                </p>

                {/* Situation Brief */}
                <div className="mt-2 text-xs text-slate-400 font-mono bg-black/40 px-3 py-1.5 rounded-lg border border-slate-800/80 inline-flex items-center gap-2 max-w-full truncate">
                  <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="text-slate-300 truncate">SITREP: {disasterState.situationBrief}</span>
                </div>
              </div>
            </div>

            {/* Right: Master Controls & Severity Dropdown */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
              
              {/* MASTER ON / OFF BUTTON */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-2.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                    soundEnabled ? 'bg-amber-950/80 border-amber-500 text-amber-300' : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                  title={soundEnabled ? "Siren alerts enabled (Click to mute)" : "Enable siren test chime"}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
                  <span className="hidden sm:inline">{soundEnabled ? 'Sound ON' : 'Mute'}</span>
                </button>

                <button
                  onClick={() => handleToggleDisaster(!isDisasterMode)}
                  className={`flex-1 sm:flex-none px-6 py-3.5 rounded-xl font-black text-sm tracking-wider uppercase flex items-center justify-center gap-3 shadow-2xl transition-all duration-300 cursor-pointer ${
                    isDisasterMode
                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-950/90 ring-4 ring-red-500/60 hover:scale-[1.02]'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/80 ring-2 ring-emerald-400/40 hover:scale-[1.02]'
                  }`}
                >
                  <Flame className={`w-5 h-5 ${isDisasterMode ? 'animate-bounce' : ''}`} />
                  <span>{isDisasterMode ? 'DEACTIVATE DISASTER MODE' : 'ENGAGE DISASTER MODE'}</span>
                </button>
              </div>

              {/* Severity Selector (when Disaster Mode is active) */}
              {isDisasterMode && (
                <div className="flex items-center gap-2 bg-black/50 p-1.5 rounded-xl border border-red-500/40">
                  <span className="text-[10px] font-mono text-red-300 px-1 font-bold">SEVERITY:</span>
                  <select
                    value={disasterState.severityLevel}
                    onChange={(e) => handleSeverityChange(e.target.value as DisasterModeState['severityLevel'])}
                    className="bg-slate-900 text-red-200 text-xs font-bold font-mono rounded-lg px-2.5 py-1 border border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer"
                  >
                    <option value="LEVEL 1: LOCAL WATCH">LEVEL 1: LOCAL WATCH</option>
                    <option value="LEVEL 2: DISTRICT EMERGENCY">LEVEL 2: DISTRICT EMERGENCY</option>
                    <option value="LEVEL 3: REGIONAL RED ALERT">LEVEL 3: REGIONAL RED ALERT</option>
                  </select>
                </div>
              )}

              {/* Live Time Sync */}
              <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>DEOC Operational Clock • UTC+5:30 IST</span>
              </div>
            </div>

          </div>
        </div>

        {/* TACTICAL KEY METRICS BAR */}
        <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y sm:divide-y-0 border-t ${
          isDisasterMode ? 'bg-black/60 border-red-500/40 divide-red-900/40' : 'bg-slate-950/60 border-slate-800 divide-slate-800'
        }`}>
          {/* Affected Districts */}
          <div 
            onClick={() => setActiveTab('districts')}
            className="p-3.5 cursor-pointer hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Affected Districts</span>
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-red-400">
              {disasterState.affectedDistricts.length}
            </div>
            <div className="text-[10px] text-slate-400 truncate">High Priority Zones</div>
          </div>

          {/* Blocked Routes */}
          <div 
            onClick={() => { setActiveTab('routes'); setRouteFilter('BLOCKED'); }}
            className="p-3.5 cursor-pointer hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Blocked Routes</span>
              <AlertCircle className="w-3.5 h-3.5 text-red-500 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-red-400">
              {blockedRoutes.length}
            </div>
            <div className="text-[10px] text-red-400/80 font-bold truncate">Impassable / Washout</div>
          </div>

          {/* High-Risk Routes */}
          <div 
            onClick={() => { setActiveTab('routes'); setRouteFilter('HIGH_RISK'); }}
            className="p-3.5 cursor-pointer hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>High-Risk Corridors</span>
              <Activity className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-amber-400">
              {highRiskRoutes.length}
            </div>
            <div className="text-[10px] text-slate-400 truncate">Single Lane / Mudslide</div>
          </div>

          {/* Emergency Green Corridors */}
          <div 
            onClick={() => { setActiveTab('routes'); setRouteFilter('GREEN_CORRIDOR'); }}
            className="p-3.5 cursor-pointer hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Green Corridors</span>
              <Navigation className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
              {greenCorridors.length}
            </div>
            <div className="text-[10px] text-emerald-400/80 font-bold truncate">Police Escort Active</div>
          </div>

          {/* Critical Supplies In Transit */}
          <div 
            onClick={() => setActiveTab('deliveries')}
            className="p-3.5 cursor-pointer hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Critical Convoys</span>
              <Truck className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-cyan-300">
              {criticalDeliveries.length}
            </div>
            <div className="text-[10px] text-slate-400 truncate">Oxygen & Drug Loads</div>
          </div>

          {/* Relief & Medical Hubs */}
          <div 
            onClick={() => setActiveTab('hospitals')}
            className="p-3.5 cursor-pointer hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Medical & Camps</span>
              <Hospital className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-indigo-300">
              {reliefLocations.length}
            </div>
            <div className="text-[10px] text-red-400 truncate">{criticalShortageHospitals.length} in Critical Shortage</div>
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION STRIP */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 border-b border-slate-800 text-xs scrollbar-thin">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'map'
                ? isDisasterMode 
                  ? 'bg-red-600 text-white shadow-md' 
                  : 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Tactical Map & Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('districts')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'districts'
                ? isDisasterMode ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-900'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-red-400" />
            <span>Affected Districts ({disasterState.affectedDistricts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('routes')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'routes'
                ? isDisasterMode ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-900'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>Route Matrix ({blockedRoutes.length} Blocked)</span>
          </button>

          <button
            onClick={() => setActiveTab('deliveries')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'deliveries'
                ? isDisasterMode ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-900'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Package className="w-3.5 h-3.5 text-cyan-400" />
            <span>Critical Deliveries ({criticalDeliveries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('hospitals')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'hospitals'
                ? isDisasterMode ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-900'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Hospital className="w-3.5 h-3.5 text-indigo-400" />
            <span>Hospitals & Relief ({reliefLocations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('incidents')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'incidents'
                ? isDisasterMode ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-900'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-orange-400" />
            <span>Active Incidents ({incidents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'recommendations'
                ? isDisasterMode ? 'bg-red-600 text-white shadow-md' : 'bg-slate-100 text-slate-900'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            <span>AI Emergency Detours ({recommendations.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Refresh live telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* TAB 1: TACTICAL GIS MAP & OVERVIEW */}
      {activeTab === 'map' && (
        <div className="space-y-6">
          {/* Tactical GIS Map */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-emerald-400" />
                  Live GIS Tactical Command Map
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time overlays of Blocked Corridors (Red Dash), Green Corridors (Emerald), Medical Convoys & Relief Hubs
                </p>
              </div>

              {/* Quick Map Legend */}
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/40">● Blocked Route</span>
                <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40">● High Risk</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">● Green Corridor</span>
                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/40">🏥 Hospital / Depot</span>
              </div>
            </div>

            <NerGisMap 
              routes={routes}
              vehicles={vehicles}
              incidents={incidents}
              reliefLocations={reliefLocations}
              height="520px"
              showControls={true}
            />
          </div>

          {/* Quick Split: Emergency Green Corridors & Priority Lifeline Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Green Corridors */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Active Green Corridors
                </h3>
                <span className="text-xs text-emerald-400 font-mono font-bold">{greenCorridors.length} Verified</span>
              </div>

              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {disasterState.emergencyGreenCorridors.map((corridor, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-lg border border-emerald-500/30 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-emerald-400 font-mono">{corridor}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-500/40">
                        100% CLEAR
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Guaranteed clear lane with highway patrol escorts for oxygen tankers, ambulances, and SDRF rescue convoys.
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Blocked Corridors & Roadblocks */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  Impassable Blockades
                </h3>
                <span className="text-xs text-red-400 font-mono font-bold">{blockedRoutes.length} Corridors</span>
              </div>

              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {blockedRoutes.map((route) => (
                  <div key={route.id} className="bg-slate-950 p-3 rounded-lg border border-red-500/40 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-red-300 font-mono">{route.corridorCode} ({route.name})</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-950 text-red-300 font-bold border border-red-500/50">
                        NO ACCESS
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium">
                      {route.blockageReason || 'Massive slope collapse. All freight traffic stopped.'}
                    </p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
                      <span>Terrain: {route.terrainType}</span>
                      <span className="text-amber-400">Health: {route.healthScore}/100</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Rapid Lifeline Actions */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  Lifeline Operations Dispatch
                </h3>
                <span className="text-xs text-cyan-400 font-mono">EOC Authority</span>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  Directly dispatch emergency convoys from Central Strategic Depots (Guwahati / Siliguri) to cutoff hospitals or relief camps.
                </p>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                  <div className="text-slate-300 font-bold">Emergency Supply Stock:</div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-slate-900 p-2 rounded border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Medical Oxygen:</span>
                      <strong className="text-emerald-400 font-mono">{totalOxygenCylinders} D-Types</strong>
                    </div>
                    <div className="bg-slate-900 p-2 rounded border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Relief Occupancy:</span>
                      <strong className="text-cyan-300 font-mono">{totalShelterOccupancy} / {totalShelterCapacity}</strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedReliefTarget(reliefLocations[0]);
                    setDispatchModalOpen(true);
                  }}
                  className="w-full py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Package className="w-4 h-4" />
                  <span>Dispatch Emergency Supply Convoy</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: AFFECTED DISTRICTS */}
      {activeTab === 'districts' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-400" />
                Affected Districts & High-Risk Zones ({disasterState.affectedDistricts.length})
              </h3>
              <p className="text-xs text-slate-400">
                Districts under active weather warnings, landslides, or flood surges requiring emergency supply clearance.
              </p>
            </div>
            
            {/* Filter by district */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-mono">Highlight:</span>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-slate-950 text-xs font-mono text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="ALL">All Affected Districts</option>
                {disasterState.affectedDistricts.map((d, i) => (
                  <option key={i} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {disasterState.affectedDistricts.map((districtName, idx) => {
              const matchingHospitals = reliefLocations.filter(h => h.district.toLowerCase().includes(districtName.toLowerCase()) || districtName.toLowerCase().includes(h.district.toLowerCase()));
              const matchingIncidents = incidents.filter(i => i.district.toLowerCase().includes(districtName.toLowerCase()) || districtName.toLowerCase().includes(i.district.toLowerCase()));
              const hasCriticalShortage = matchingHospitals.some(h => h.status === 'Critical Shortage');

              return (
                <div 
                  key={idx}
                  className={`bg-slate-900 rounded-xl p-4 border transition-all ${
                    hasCriticalShortage 
                      ? 'border-red-500/60 shadow-lg shadow-red-950/40 ring-1 ring-red-500/30' 
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5 mb-2.5">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-100">{districtName}</h4>
                      <p className="text-[11px] text-slate-400">NER Disaster Alert Zone</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      hasCriticalShortage 
                        ? 'bg-red-950 text-red-300 border border-red-500/40 animate-pulse' 
                        : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                    }`}>
                      {hasCriticalShortage ? 'CRITICAL SHORTAGE' : 'ALERT LEVEL 2'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Medical Facilities:</span>
                      <strong className="text-slate-200 font-mono">{matchingHospitals.length} Hubs</strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Reported Hazards:</span>
                      <strong className="text-red-400 font-mono">{matchingIncidents.length} Active</strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Assigned Battalion:</span>
                      <strong className="text-cyan-300 font-mono">1st / 12th NDRF Unit</strong>
                    </div>

                    {matchingHospitals.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-800 text-[11px]">
                        <span className="text-slate-400 block mb-1">Key Facility:</span>
                        <div className="bg-slate-950 p-2 rounded border border-slate-800 flex items-center justify-between">
                          <span className="font-semibold text-slate-200 truncate">{matchingHospitals[0].name}</span>
                          <span className="text-emerald-400 font-mono text-[10px]">{matchingHospitals[0].oxygenCylindersAvailable} O₂</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: ROUTE MATRIX (BLOCKED, HIGH RISK, GREEN CORRIDORS) */}
      {activeTab === 'routes' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                Strategic Highway Passability & Corridor Status
              </h3>
              <p className="text-xs text-slate-400">
                Detailed view of Blocked Corridors, High-Risk Slopes, and verified Emergency Green Corridors.
              </p>
            </div>

            {/* Quick Filter Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setRouteFilter('ALL')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors ${
                  routeFilter === 'ALL' ? 'bg-slate-200 text-slate-900' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({routes.length})
              </button>
              <button
                onClick={() => setRouteFilter('BLOCKED')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors ${
                  routeFilter === 'BLOCKED' ? 'bg-red-600 text-white' : 'bg-slate-800 text-red-400 hover:bg-red-950'
                }`}
              >
                Blocked ({blockedRoutes.length})
              </button>
              <button
                onClick={() => setRouteFilter('HIGH_RISK')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors ${
                  routeFilter === 'HIGH_RISK' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-amber-400 hover:bg-amber-950'
                }`}
              >
                High Risk ({highRiskRoutes.length})
              </button>
              <button
                onClick={() => setRouteFilter('GREEN_CORRIDOR')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors ${
                  routeFilter === 'GREEN_CORRIDOR' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-emerald-400 hover:bg-emerald-950'
                }`}
              >
                Green Corridors ({greenCorridors.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredRoutes.map((route) => {
              const isBlocked = route.status === 'blocked';
              const isHighRisk = route.status === 'high_risk';
              const isGreen = route.criticalSupplyUsable && route.status === 'open';

              return (
                <div
                  key={route.id}
                  className={`bg-slate-900 rounded-xl p-4 border transition-all ${
                    isBlocked 
                      ? 'border-red-500/70 shadow-lg shadow-red-950/50 ring-1 ring-red-500/30' 
                      : isHighRisk 
                      ? 'border-amber-500/50' 
                      : isGreen 
                      ? 'border-emerald-500/40' 
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5 mb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-100">{route.corridorCode}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{route.originCity} &rarr; {route.destinationCity}</span>
                      </div>
                      <h4 className="font-semibold text-xs text-slate-300 mt-0.5">{route.name}</h4>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      isBlocked ? 'bg-red-950 text-red-300 border border-red-500/50 animate-pulse' :
                      isHighRisk ? 'bg-amber-950 text-amber-300 border border-amber-500/40' :
                      isGreen ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {isBlocked ? 'COMPLETELY BLOCKED' : isHighRisk ? 'HIGH HAZARD' : isGreen ? 'EMERGENCY GREEN' : 'OPEN'}
                    </span>
                  </div>

                  {/* Blockage Alert / Detour Notice */}
                  {route.blockageReason && (
                    <div className="p-2.5 rounded-lg bg-red-950/80 border border-red-500/40 text-red-200 text-xs mb-3 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-[11px] uppercase tracking-wider text-red-300">Hazard Warning:</strong>
                        <span>{route.blockageReason}</span>
                      </div>
                    </div>
                  )}

                  {/* Factor Breakdown */}
                  <div className="grid grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px]">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Health Score:</span>
                      <strong className={`font-mono ${route.healthScore >= 75 ? 'text-emerald-400' : route.healthScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                        {route.healthScore}/100
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Landslide Risk:</span>
                      <strong className={`font-mono ${route.factors.landslideRisk > 50 ? 'text-red-400' : 'text-slate-300'}`}>
                        {route.factors.landslideRisk}%
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Flood Risk:</span>
                      <strong className={`font-mono ${route.factors.floodRisk > 50 ? 'text-amber-400' : 'text-slate-300'}`}>
                        {route.factors.floodRisk}%
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Passability:</span>
                      <strong className="text-cyan-300 font-mono">
                        {route.factors.currentAccessibility}%
                      </strong>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Length: <strong>{route.distanceKm} km</strong> • Transit: <strong>{Math.round(route.currentDurationMins / 60)}h {route.currentDurationMins % 60}m</strong></span>
                    <span>Terrain: <strong>{route.terrainType}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: CRITICAL DELIVERIES (PRIORITIZING MEDICINES, OXYGEN, FOOD & RELIEF) */}
      {activeTab === 'deliveries' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
                <Package className="w-4 h-4 text-cyan-400" />
                Critical Lifeline Deliveries & Priority Convoys ({criticalDeliveries.length})
              </h3>
              <p className="text-xs text-slate-400">
                Prioritizing Liquid Medical Oxygen, Blood Plasma, Emergency Medicines, Disaster Relief Food, and Drinking Water.
              </p>
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-mono">Filter Cargo:</span>
              <select
                value={selectedCargoCategory}
                onChange={(e) => setSelectedCargoCategory(e.target.value)}
                className="bg-slate-950 text-xs font-mono text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="ALL">All Priority Cargo</option>
                <option value="Oxygen Cylinders">Oxygen Cylinders / LMO</option>
                <option value="Medicines">Medicines & Blood</option>
                <option value="Disaster Relief Food">Disaster Relief Food</option>
                <option value="Drinking Water">Drinking Water</option>
                <option value="Emergency Shelter Kits">Emergency Shelter Kits</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {criticalDeliveries.map((delivery) => {
              const isOxygen = delivery.category === 'Oxygen Cylinders';
              const isMedicine = delivery.category === 'Medicines' || delivery.category === 'Blood & Plasma';
              const isFood = delivery.category === 'Disaster Relief Food';

              return (
                <div 
                  key={delivery.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 shadow-lg space-y-3 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-lg shrink-0 ${
                        isOxygen ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' :
                        isMedicine ? 'bg-red-950 text-red-400 border border-red-500/40' :
                        isFood ? 'bg-amber-950 text-amber-400 border border-amber-500/40' :
                        'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                      }`}>
                        {isOxygen ? <Package className="w-5 h-5" /> : isMedicine ? <ShieldAlert className="w-5 h-5" /> : <Truck className="w-5 h-5" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-100">{delivery.cargoName}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 font-bold border border-red-500/40">
                            {delivery.priorityLevel} PRIORITY
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono">
                          Tracking: <span className="text-cyan-300">{delivery.trackingCode}</span> • Vehicle: <span className="text-slate-200">{delivery.vehicleReg}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold font-mono uppercase ${
                        delivery.status === 'in_transit' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' :
                        delivery.status === 'delayed' ? 'bg-amber-950 text-amber-300 border border-amber-500/40 animate-pulse' :
                        delivery.status === 'rerouted' ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/40' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {delivery.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Route & Destination Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                      <span className="text-slate-500 text-[10px] block">Origin & Destination:</span>
                      <div className="font-semibold text-slate-200">{delivery.origin} &rarr; {delivery.destinationFacility}</div>
                      <div className="text-[10px] text-cyan-400 font-mono">{delivery.destinationDistrict}, {delivery.state}</div>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                      <span className="text-slate-500 text-[10px] block">Assigned Corridor:</span>
                      <div className="font-semibold text-slate-200 truncate">{delivery.allocatedCorridorName}</div>
                      <div className="text-[10px] text-emerald-400 font-mono">✓ Green Corridor Police Escort</div>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                      <span className="text-slate-500 text-[10px] block">Consignee & Notes:</span>
                      <div className="font-semibold text-slate-200">{delivery.reliefConsignee}</div>
                      <div className="text-[10px] text-slate-400 truncate">{delivery.notes || 'Clearance active.'}</div>
                    </div>
                  </div>

                  {/* Temperature Sensitive alert if any */}
                  {delivery.temperatureSensitive && (
                    <div className="flex items-center gap-2 text-[11px] text-cyan-300 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-500/30">
                      <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Cold-Chain Monitor Active: Biologicals/Vaccines maintained at 2°C - 8°C. Continuous GPS telemetry locked.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: HOSPITALS & RELIEF CENTERS (DEMO DATA) */}
      {activeTab === 'hospitals' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
                  <Hospital className="w-4 h-4 text-indigo-400" />
                  NER Medical Centers & Relief Camps Directory
                </h3>
                <span className="bg-indigo-950 text-indigo-300 border border-indigo-500/40 text-[10px] font-bold font-mono px-2 py-0.5 rounded">
                  DEMO DATA
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Hospital bed occupancy, emergency oxygen reserves, and direct relief convoy dispatch actions across NER states.
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedReliefTarget(reliefLocations[0]);
                setDispatchModalOpen(true);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Package className="w-3.5 h-3.5" />
              <span>New Supply Dispatch</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHospitals.map((loc) => {
              const isShortage = loc.status === 'Critical Shortage';
              const occupancyPct = Math.round((loc.currentOccupancy / loc.capacityPersons) * 100);

              return (
                <div
                  key={loc.id}
                  className={`bg-slate-900 rounded-xl p-4 border transition-all ${
                    isShortage 
                      ? 'border-red-500/60 shadow-lg shadow-red-950/40 ring-1 ring-red-500/30' 
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5 mb-2.5">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-100">{loc.name}</h4>
                      <p className="text-[11px] text-slate-400">{loc.district}, {loc.state} • <span className="text-indigo-400 font-medium">{loc.type}</span></p>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      isShortage 
                        ? 'bg-red-950 text-red-300 border border-red-500/40 animate-pulse' 
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {loc.status}
                    </span>
                  </div>

                  {/* Stock Metrics */}
                  <div className="space-y-2 text-xs">
                    {/* Oxygen Stock */}
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-emerald-400" /> Oxygen Cylinders:
                      </span>
                      <strong className={`font-mono text-sm ${loc.oxygenCylindersAvailable < 20 ? 'text-red-400 font-black' : 'text-emerald-400'}`}>
                        {loc.oxygenCylindersAvailable} Units {loc.oxygenCylindersAvailable < 20 ? '(LOW)' : ''}
                      </strong>
                    </div>

                    {/* Occupancy bar */}
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Occupancy ({occupancyPct}%):</span>
                        <span className="text-slate-200 font-mono">{loc.currentOccupancy} / {loc.capacityPersons} Persons</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${occupancyPct > 85 ? 'bg-red-500' : 'bg-indigo-500'}`}
                          style={{ width: `${Math.min(100, occupancyPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Supplies Stock */}
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="bg-slate-950 p-2 rounded border border-slate-800">
                        <span className="text-slate-500 text-[10px] block">Medical Stock:</span>
                        <strong className={`font-mono ${loc.medicalSuppliesStockPct < 50 ? 'text-red-400' : 'text-slate-200'}`}>
                          {loc.medicalSuppliesStockPct}%
                        </strong>
                      </div>
                      <div className="bg-slate-950 p-2 rounded border border-slate-800">
                        <span className="text-slate-500 text-[10px] block">Food & Water:</span>
                        <strong className="text-slate-200 font-mono">{loc.foodWaterStockPct}%</strong>
                      </div>
                    </div>

                    {/* Contact & Dispatch Action */}
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                      <div className="text-slate-400">
                        <div>Officer: <strong className="text-slate-300">{loc.contactOfficer}</strong></div>
                        <div className="flex items-center gap-1 text-slate-300 font-mono text-[10px]">
                          <PhoneCall className="w-3 h-3 text-emerald-400" /> {loc.contactPhone}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedReliefTarget(loc);
                          setDispatchModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-bold shadow transition-colors cursor-pointer"
                      >
                        Dispatch Supply
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: ACTIVE INCIDENTS */}
      {activeTab === 'incidents' && (
        <div className="space-y-4">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-orange-400" />
                Active Field Incident Stream ({incidents.length})
              </h3>
              <p className="text-xs text-slate-400">
                Ground hazards verified by field officers, patrolling engineers, and satellite flood sensors.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {incidents.map((incident) => (
              <div
                key={incident.id}
                className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3 shadow-lg"
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-100">{incident.incidentType}</span>
                      {incident.verifiedByAdmin ? (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-500/40">
                          ✓ ADMIN VERIFIED
                        </span>
                      ) : (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 font-bold border border-amber-500/40">
                          ⏳ PENDING REVIEW
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-300 font-medium mt-0.5">{incident.locationName}</div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                    incident.severity === 'Critical / Impassable' ? 'bg-red-950 text-red-300 border border-red-500/50 animate-pulse' :
                    incident.severity === 'Severe' ? 'bg-orange-950 text-orange-300' :
                    'bg-amber-950 text-amber-300'
                  }`}>
                    {incident.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  {incident.description}
                </p>

                {incident.photoUrl && (
                  <div className="rounded-lg overflow-hidden border border-slate-800 max-h-36 bg-slate-950">
                    <img src={incident.photoUrl} alt="Field Hazard Evidence" className="w-full h-36 object-cover" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-800/80">
                  <div>Passability: <strong className="text-cyan-300 font-mono">{incident.roadStatus}</strong></div>
                  <div>Reported By: <strong className="text-slate-200">{incident.reportedByName}</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: AI EMERGENCY ROUTE RECOMMENDATIONS */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <h3 className="font-extrabold text-base text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              AI Automated Disaster Detour & Route Recommendations
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Gemini & Geo-Algorithmic routing intelligence evaluating slope risk reduction, flash flood avoidances, and travel time delta.
            </p>
          </div>

          <div className="space-y-4">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-slate-900 rounded-xl p-5 border border-yellow-500/40 shadow-xl space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
                      RECOMMENDED EMERGENCY BYPASS
                    </span>
                    <h4 className="text-base font-extrabold text-slate-100 mt-1">{rec.recommendationTitle}</h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                      Safety Gain: +{rec.riskReductionPct}%
                    </span>
                    <button
                      onClick={() => handleEnforceEmergencyDetour(rec)}
                      className="px-4 py-2 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-xs rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Enforce Detour for Convoys</span>
                    </button>
                  </div>
                </div>

                {/* Source vs Recommended Comparison Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-red-950/30 p-3 rounded-lg border border-red-500/30 space-y-1 text-xs">
                    <div className="text-red-400 font-bold flex items-center justify-between">
                      <span>Source / Blocked Route:</span>
                      <span className="font-mono">{rec.sourceRiskPct}% Risk</span>
                    </div>
                    <div className="text-slate-200 font-semibold">{rec.sourceRouteName}</div>
                    <div className="text-[11px] text-slate-400">Health: {rec.sourceHealthScore}/100 • Transit: {Math.round(rec.sourceDurationMins / 60)}h {rec.sourceDurationMins % 60}m</div>
                  </div>

                  <div className="bg-emerald-950/30 p-3 rounded-lg border border-emerald-500/30 space-y-1 text-xs">
                    <div className="text-emerald-400 font-bold flex items-center justify-between">
                      <span>Green Corridor Alternative:</span>
                      <span className="font-mono">{rec.recommendedRiskPct}% Risk</span>
                    </div>
                    <div className="text-slate-100 font-bold">{rec.recommendedRouteName}</div>
                    <div className="text-[11px] text-emerald-300">Health: {rec.recommendedHealthScore}/100 • Delta: {rec.timeDifferenceMins > 0 ? `+${rec.timeDifferenceMins}m` : `${rec.timeDifferenceMins}m`}</div>
                  </div>
                </div>

                {/* Reasoning & Explainability Factors */}
                <div className="space-y-2 text-xs">
                  <div className="font-bold text-slate-200">Algorithmic Decision Justification:</div>
                  <ul className="space-y-1 text-slate-300">
                    {rec.reasons.map((reason, rIdx) => (
                      <li key={rIdx} className="flex items-start gap-2 text-[11px]">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Strict Priority Policy Note */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-300">
                  <span className="text-yellow-400 font-bold block mb-0.5">Critical Cargo Protocol:</span>
                  <span>{rec.priorityConsideration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DISPATCH EMERGENCY CONVOY MODAL */}
      {dispatchModalOpen && selectedReliefTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-base text-slate-100">Dispatch Emergency Lifeline Convoy</h3>
              </div>
              <button onClick={() => setDispatchModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Destination Facility & District:</label>
                <input
                  type="text"
                  disabled
                  value={`${selectedReliefTarget.name} (${selectedReliefTarget.district}, ${selectedReliefTarget.state})`}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-300 font-semibold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Priority Cargo Category:</label>
                <select
                  value={dispatchSupplyType}
                  onChange={(e) => setDispatchSupplyType(e.target.value as CargoCategory)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-slate-200 font-semibold focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Oxygen Cylinders">Liquid Medical Oxygen (LMO / D-Type Cylinders)</option>
                  <option value="Medicines">Emergency Pharmaceuticals & Blood Plasma</option>
                  <option value="Disaster Relief Food">Disaster Ration Kits & High-Calorie Biscuits</option>
                  <option value="Drinking Water">Potable Water Tanker (10,000L)</option>
                  <option value="Emergency Shelter Kits">Tarpaulins & Waterproof Tents</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Quantity / Payload Description:</label>
                <input
                  type="text"
                  value={dispatchQuantity}
                  onChange={(e) => setDispatchQuantity(e.target.value)}
                  placeholder="e.g. 50 D-Type Cylinders (8.5 Tons)"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="bg-emerald-950/40 p-3 rounded-lg border border-emerald-500/30 text-[11px] text-emerald-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Green Corridor Escort Guaranteed
                </div>
                <p className="text-slate-300">
                  Convoy will be allocated priority passage with State Police escort via the Haflong/Lava Green Corridor.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDispatchModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-lg flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Authorize Immediate Dispatch</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

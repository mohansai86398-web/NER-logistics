import React, { useState, useEffect, useMemo } from 'react';
import { 
  Hospital, 
  MapPin, 
  Navigation, 
  Activity, 
  Crosshair, 
  Search, 
  Filter, 
  Phone, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  HeartPulse, 
  Compass, 
  Layers, 
  CheckCircle2, 
  ArrowRight, 
  Route, 
  Bed, 
  Gauge, 
  ExternalLink,
  ChevronRight,
  Database,
  RefreshCw,
  Info,
  Car
} from 'lucide-react';
import { 
  OsmHealthcareFacility, 
  OSM_NER_HEALTHCARE_DATA, 
  getNearbyHealthcareFacilities 
} from '../data/osmHealthcareData.js';
import { 
  UserLocation, 
  NER_PRESET_LOCATIONS, 
  PresetLocation, 
  RouteToHospital, 
  generateOfflineRouteToHospital,
  calculateHaversineDistanceKm,
  estimateTravelTimeMinutes
} from '../utils/geolocation.js';
import { NerGisMap } from '../components/map/NerGisMap.js';
import { HighwayRoute, TrackedVehicle, FieldIncidentReport, ReliefLocation } from '../types/index.js';

interface NearbyHospitalsPageProps {
  routes?: HighwayRoute[];
  vehicles?: TrackedVehicle[];
  incidents?: FieldIncidentReport[];
  reliefLocations?: ReliefLocation[];
  onNavigateToEmergency?: () => void;
}

export const NearbyHospitalsPage: React.FC<NearbyHospitalsPageProps> = ({
  routes = [],
  vehicles = [],
  incidents = [],
  reliefLocations = [],
  onNavigateToEmergency
}) => {
  // User Geolocation State (Default to Guwahati Panbazar for instant preview)
  const defaultPreset = NER_PRESET_LOCATIONS[0];
  const [userLocation, setUserLocation] = useState<UserLocation>({
    lat: defaultPreset.lat,
    lng: defaultPreset.lng,
    addressName: defaultPreset.name,
    source: 'preset',
    accuracyMeters: 50
  });

  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset.id);
  const [isLocatingGps, setIsLocatingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Filters and Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [emergencyOnly, setEmergencyOnly] = useState<boolean>(false);
  const [icuOnly, setIcuOnly] = useState<boolean>(false);
  const [bloodBankOnly, setBloodBankOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'distance' | 'beds' | 'icu'>('distance');

  // Selected Hospital & Active Emergency Route
  const [selectedHospital, setSelectedHospital] = useState<OsmHealthcareFacility | null>(
    OSM_NER_HEALTHCARE_DATA[0]
  );
  const [activeRoute, setActiveRoute] = useState<RouteToHospital | null>(null);
  const [showDirectionsModal, setShowDirectionsModal] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'split' | 'map' | 'list'>('split');

  // Acquire Real GPS Location from Browser
  const handleAcquireRealGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocatingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setUserLocation({
          lat: latitude,
          lng: longitude,
          accuracyMeters: Math.round(accuracy),
          addressName: `Live GPS Fix (±${Math.round(accuracy)}m)`,
          source: 'gps',
          timestamp: Date.now()
        });
        setSelectedPresetId('custom');
        setIsLocatingGps(false);
      },
      (err) => {
        console.warn('GPS location error:', err);
        setGpsError(
          err.code === 1
            ? 'GPS permission denied. Using selected NER station hub.'
            : 'Unable to acquire accurate GPS fix. Using station hub.'
        );
        setIsLocatingGps(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000
      }
    );
  };

  // Switch Preset Location
  const handleSelectPreset = (presetId: string) => {
    const preset = NER_PRESET_LOCATIONS.find((p) => p.id === presetId);
    if (preset) {
      setSelectedPresetId(preset.id);
      setUserLocation({
        lat: preset.lat,
        lng: preset.lng,
        addressName: `${preset.name} (${preset.city}, ${preset.state})`,
        source: 'preset',
        accuracyMeters: 50
      });
      setGpsError(null);
    }
  };

  // Filter and Sort Hospitals
  const filteredHospitals = useMemo(() => {
    let list = [...OSM_NER_HEALTHCARE_DATA];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          h.district.toLowerCase().includes(q) ||
          h.state.toLowerCase().includes(q) ||
          h.specialties.some((s) => s.toLowerCase().includes(q)) ||
          h.roadConnectivity.toLowerCase().includes(q)
      );
    }

    if (selectedState !== 'ALL') {
      list = list.filter((h) => h.state.toUpperCase() === selectedState.toUpperCase());
    }

    if (selectedType !== 'ALL') {
      list = list.filter((h) => h.type.toUpperCase() === selectedType.toUpperCase());
    }

    if (emergencyOnly) {
      list = list.filter((h) => h.emergency);
    }

    if (icuOnly) {
      list = list.filter((h) => h.icuBeds > 0);
    }

    if (bloodBankOnly) {
      list = list.filter((h) => h.bloodBank);
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'distance') {
        const distA = calculateHaversineDistanceKm(userLocation.lat, userLocation.lng, a.lat, a.lng);
        const distB = calculateHaversineDistanceKm(userLocation.lat, userLocation.lng, b.lat, b.lng);
        return distA - distB;
      }
      if (sortBy === 'beds') {
        return b.availableBeds - a.availableBeds;
      }
      if (sortBy === 'icu') {
        return b.icuBeds - a.icuBeds;
      }
      return 0;
    });

    return list;
  }, [
    searchQuery,
    selectedState,
    selectedType,
    emergencyOnly,
    icuOnly,
    bloodBankOnly,
    sortBy,
    userLocation
  ]);

  // Compute Active Route when user triggers routing
  const handleCalculateRoute = (hospital: OsmHealthcareFacility) => {
    setSelectedHospital(hospital);
    const route = generateOfflineRouteToHospital(userLocation, hospital);
    setActiveRoute(route);
  };

  // Auto-calculate route on initial load for closest hospital
  useEffect(() => {
    if (filteredHospitals.length > 0 && !activeRoute) {
      const closest = filteredHospitals[0];
      setSelectedHospital(closest);
      const route = generateOfflineRouteToHospital(userLocation, closest);
      setActiveRoute(route);
    }
  }, [userLocation]);

  // States summary list
  const uniqueStates = ['ALL', 'Assam', 'Meghalaya', 'Tripura', 'Nagaland', 'Manipur', 'Mizoram', 'Arunachal Pradesh', 'Sikkim'];

  return (
    <div className="space-y-4 pb-12">
      {/* Header Banner with Real-time GPS Engine & Offline OSM Indicator */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <Hospital className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-100 font-mono tracking-tight">
                    NEARBY HOSPITALS & HEALTHCARE
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                    <Database className="w-3 h-3" />
                    OSM OFFLINE SYNC
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  OpenStreetMap verified Medical Colleges, District Hospitals, CHCs, and PHCs across the 8 NER States with offline GPS routing.
                </p>
              </div>
            </div>
          </div>

          {/* GPS Location Controls */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-mono flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                Origin:
              </span>
              <select
                value={selectedPresetId}
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                {NER_PRESET_LOCATIONS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
                {selectedPresetId === 'custom' && (
                  <option value="custom">📍 Live GPS Device Fix</option>
                )}
              </select>
            </div>

            <button
              onClick={handleAcquireRealGps}
              disabled={isLocatingGps}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow transition-all disabled:opacity-50"
              title="Acquire live GPS coordinates from your device browser"
            >
              {isLocatingGps ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Crosshair className="w-3.5 h-3.5 text-blue-200" />
              )}
              <span>{isLocatingGps ? 'Locating...' : 'Use Device GPS'}</span>
            </button>
          </div>
        </div>

        {/* GPS Status Alert if error or info */}
        {gpsError && (
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 p-2 rounded-lg">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{gpsError}</span>
          </div>
        )}
      </div>

      {/* Metrics Quick Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-slate-800/80 p-3.5 rounded-xl">
          <div className="text-[11px] text-slate-400 font-mono uppercase">Total OSM Facilities</div>
          <div className="text-xl font-bold font-mono text-slate-100 mt-1">
            {OSM_NER_HEALTHCARE_DATA.length}
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">8 States Covered</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 p-3.5 rounded-xl">
          <div className="text-[11px] text-slate-400 font-mono uppercase">24x7 Emergency Units</div>
          <div className="text-xl font-bold font-mono text-rose-400 mt-1">
            {OSM_NER_HEALTHCARE_DATA.filter((h) => h.emergency).length}
          </div>
          <div className="text-[10px] text-rose-300 mt-0.5">Level I-III Trauma Capable</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 p-3.5 rounded-xl">
          <div className="text-[11px] text-slate-400 font-mono uppercase">Total ICU Capacity</div>
          <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
            {OSM_NER_HEALTHCARE_DATA.reduce((acc, curr) => acc + curr.icuBeds, 0)}
          </div>
          <div className="text-[10px] text-cyan-300 mt-0.5">Advanced Ventilator Beds</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 p-3.5 rounded-xl">
          <div className="text-[11px] text-slate-400 font-mono uppercase">Oxygen Plants Active</div>
          <div className="text-xl font-bold font-mono text-amber-400 mt-1">
            {OSM_NER_HEALTHCARE_DATA.filter((h) => h.oxygenAvailability.includes('Plant') || h.oxygenAvailability.includes('Liquid')).length}
          </div>
          <div className="text-[10px] text-amber-300 mt-0.5">PSA On-site Generation</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hospitals by name, city, district, highway..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>

        {/* State Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400 font-mono">State:</span>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            {uniqueStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Facility Tier */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400 font-mono">Tier:</span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="ALL">All Tiers</option>
            <option value="Medical College">Medical College / AIIMS</option>
            <option value="Hospital">General & District Hospitals</option>
            <option value="CHC">Community Health Centres (CHC)</option>
            <option value="PHC">Primary Health Centres (PHC)</option>
          </select>
        </div>

        {/* Checkbox Toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEmergencyOnly(!emergencyOnly)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
              emergencyOnly
                ? 'bg-rose-600 text-white shadow'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            <Activity className="w-3 h-3" />
            24x7 Emergency
          </button>

          <button
            onClick={() => setIcuOnly(!icuOnly)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
              icuOnly
                ? 'bg-cyan-600 text-white shadow'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            <Bed className="w-3 h-3" />
            ICU Available
          </button>

          <button
            onClick={() => setBloodBankOnly(!bloodBankOnly)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
              bloodBankOnly
                ? 'bg-red-600 text-white shadow'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            <HeartPulse className="w-3 h-3" />
            Blood Bank
          </button>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400 font-mono">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none"
          >
            <option value="distance">Nearest Distance (GPS)</option>
            <option value="beds">Most Available Beds</option>
            <option value="icu">Most ICU Units</option>
          </select>
        </div>
      </div>

      {/* Main Split Interface: Left Hospital Cards & Route Info, Right GIS Interactive Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Side: Hospital List & Routing Card (5 Cols on Large screens) */}
        <div className="lg:col-span-5 space-y-3">
          {/* Active Route Summary if calculated */}
          {activeRoute && selectedHospital && (
            <div className="bg-gradient-to-br from-slate-900 to-cyan-950/40 border border-cyan-500/40 rounded-xl p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-cyan-500/30 pb-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded bg-cyan-500/20 text-cyan-400 font-mono text-xs">
                    <Route className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-[10px] font-mono uppercase text-cyan-400 font-bold">
                      ACTIVE EMERGENCY GPS ROUTE
                    </div>
                    <div className="text-xs font-bold text-slate-100 truncate max-w-[220px]">
                      {activeRoute.hospitalName}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowDirectionsModal(true)}
                  className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1"
                >
                  <Navigation className="w-3 h-3" />
                  Turn-by-Turn
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
                <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Road Distance</div>
                  <div className="text-base font-bold font-mono text-white mt-0.5">
                    {activeRoute.distanceKm} <span className="text-[10px] font-normal text-slate-400">km</span>
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Est. Travel Time</div>
                  <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">
                    {activeRoute.durationFormatted}
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Accessibility</div>
                  <div className="text-xs font-bold text-cyan-300 mt-1 truncate">
                    {activeRoute.roadAccessibility}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-300 bg-slate-950/50 px-3 py-1.5 rounded-lg border border-slate-800/80">
                <span className="flex items-center gap-1 text-slate-400">
                  <Car className="w-3.5 h-3.5 text-cyan-400" />
                  Corridor: {selectedHospital.roadConnectivity}
                </span>
                <a
                  href={`tel:${selectedHospital.phone}`}
                  className="text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" />
                  {selectedHospital.phone.split(',')[0]}
                </a>
              </div>
            </div>
          )}

          {/* Hospital Cards List */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              Showing <strong className="text-slate-200">{filteredHospitals.length}</strong> facilities
            </span>
            <span className="text-[11px] font-mono">Sorted by {sortBy}</span>
          </div>

          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredHospitals.map((hospital) => {
              const isSelected = selectedHospital?.id === hospital.id;
              const directDist = calculateHaversineDistanceKm(
                userLocation.lat,
                userLocation.lng,
                hospital.lat,
                hospital.lng
              );
              const estTime = estimateTravelTimeMinutes(
                directDist,
                hospital.state === 'Meghalaya' || hospital.state === 'Sikkim' || hospital.state === 'Nagaland'
              );

              return (
                <div
                  key={hospital.id}
                  onClick={() => {
                    setSelectedHospital(hospital);
                    handleCalculateRoute(hospital);
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-rose-500/80 shadow-lg ring-1 ring-rose-500/40'
                      : 'bg-slate-950/90 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                          hospital.type === 'Medical College'
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                            : hospital.type === 'CHC'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : hospital.type === 'PHC'
                            ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        <Hospital className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-xs sm:text-sm text-slate-100">
                            {hospital.name}
                          </h3>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            {hospital.type}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {hospital.city}, {hospital.district} • <span className="text-slate-300 font-semibold">{hospital.state}</span>
                        </div>
                      </div>
                    </div>

                    {/* Distance Badge */}
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold font-mono text-rose-400">
                        {directDist} km
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        ~{estTime.durationFormatted}
                      </div>
                    </div>
                  </div>

                  {/* Bed & Infrastructure Status Grid */}
                  <div className="grid grid-cols-4 gap-1.5 mt-2.5 pt-2 border-t border-slate-800/80 text-[10px]">
                    <div className="bg-slate-900/60 p-1 rounded text-center">
                      <div className="text-slate-500">Available</div>
                      <div className="font-bold font-mono text-emerald-400">
                        {hospital.availableBeds}/{hospital.totalBeds}
                      </div>
                    </div>

                    <div className="bg-slate-900/60 p-1 rounded text-center">
                      <div className="text-slate-500">ICU Beds</div>
                      <div className="font-bold font-mono text-cyan-400">{hospital.icuBeds}</div>
                    </div>

                    <div className="bg-slate-900/60 p-1 rounded text-center">
                      <div className="text-slate-500">Oxygen</div>
                      <div className="font-bold font-mono text-amber-300 truncate">
                        {hospital.oxygenAvailability.split(' ')[0]}
                      </div>
                    </div>

                    <div className="bg-slate-900/60 p-1 rounded text-center">
                      <div className="text-slate-500">Trauma</div>
                      <div className="font-bold font-mono text-indigo-300">
                        {hospital.traumaLevel.split(' ')[0]}
                      </div>
                    </div>
                  </div>

                  {/* Footer Card Actions */}
                  <div className="flex items-center justify-between mt-2.5 text-[10px] text-slate-400">
                    <span className="truncate max-w-[200px]">
                      🛣️ {hospital.roadConnectivity}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCalculateRoute(hospital);
                        }}
                        className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 font-semibold flex items-center gap-1"
                      >
                        <Navigation className="w-2.5 h-2.5" />
                        Plot Route
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Interactive North East Map with OSM Healthcare Layer (7 Cols on Large screens) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 shadow-xl">
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                <span>NER GIS HEALTHCARE & TRAUMA GRID</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Active Hospital: <span className="text-rose-300 font-bold">{selectedHospital?.name || 'None'}</span>
              </div>
            </div>

            {/* GIS Map Component */}
            <NerGisMap
              routes={routes}
              vehicles={vehicles}
              incidents={incidents}
              reliefLocations={reliefLocations}
              healthcareFacilities={filteredHospitals}
              highlightedHospital={selectedHospital}
              userLocation={userLocation}
              hospitalRoute={activeRoute}
              onSelectHospital={(h) => {
                setSelectedHospital(h);
                handleCalculateRoute(h);
              }}
              height="580px"
              initialShowHospitals={true}
            />
          </div>

          {/* Selected Facility In-Depth Detail Card */}
          {selectedHospital && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base">🏥</span>
                    <h2 className="text-sm sm:text-base font-bold text-slate-100">
                      {selectedHospital.name}
                    </h2>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-rose-950 text-rose-300 border border-rose-500/30">
                      {selectedHospital.type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {selectedHospital.address} • {selectedHospital.city}, {selectedHospital.district} ({selectedHospital.state} - {selectedHospital.pincode})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${selectedHospital.phone}`}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg shadow transition-colors flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Casualty ({selectedHospital.phone.split(',')[0]})
                  </a>
                </div>
              </div>

              {/* Comprehensive Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 font-mono">BED CAPACITY</div>
                  <div className="text-sm font-bold text-slate-100 mt-1">
                    {selectedHospital.availableBeds} / {selectedHospital.totalBeds} Available
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-0.5">
                    {selectedHospital.icuBeds} ICU / {selectedHospital.ventilators} Ventilators
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 font-mono">OXYGEN & BLOOD</div>
                  <div className="text-sm font-bold text-amber-300 mt-1 truncate">
                    {selectedHospital.oxygenAvailability}
                  </div>
                  <div className="text-[10px] text-slate-300 mt-0.5">
                    Blood Bank: <strong className={selectedHospital.bloodBank ? 'text-emerald-400' : 'text-slate-400'}>{selectedHospital.bloodBank ? 'Yes (24/7)' : 'No'}</strong>
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 font-mono">TRAUMA & AMBULANCE</div>
                  <div className="text-sm font-bold text-indigo-300 mt-1">
                    {selectedHospital.traumaLevel}
                  </div>
                  <div className="text-[10px] text-slate-300 mt-0.5">
                    Fleet: {selectedHospital.ambulanceCount} ALS Ambulances
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 font-mono">ROAD ACCESSIBILITY</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">
                    {selectedHospital.accessibilityStatus}
                  </div>
                  <div className="text-[10px] text-slate-300 mt-0.5 truncate">
                    {selectedHospital.roadConnectivity}
                  </div>
                </div>
              </div>

              {/* Specialties and Operating Hours */}
              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400">Clinical Specialties:</span>
                  {selectedHospital.specialties.map((spec, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-medium border border-slate-700/60"
                    >
                      {spec}
                    </span>
                  ))}
                </div>

                <div className="text-slate-400 font-mono text-[10px]">
                  OSM ID: <span className="text-slate-200 font-bold">{selectedHospital.osmId}</span> • Open: <span className="text-emerald-400 font-bold">{selectedHospital.openingHours}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Turn-by-Turn Offline Navigation Modal */}
      {showDirectionsModal && activeRoute && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-xl w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">
                    Offline Turn-by-Turn Navigation
                  </h3>
                  <div className="text-xs text-slate-400 font-mono">
                    To {activeRoute.hospitalName}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowDirectionsModal(false)}
                className="text-slate-400 hover:text-white text-sm p-1 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
              <div>
                <div className="text-[10px] text-slate-400 font-mono">DISTANCE</div>
                <div className="text-lg font-bold font-mono text-white">{activeRoute.distanceKm} km</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-mono">TRAVEL TIME</div>
                <div className="text-lg font-bold font-mono text-emerald-400">{activeRoute.durationFormatted}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-mono">TERRAIN</div>
                <div className="text-xs font-bold text-amber-300 mt-1">{activeRoute.terrainType}</div>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {activeRoute.directions.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 text-xs"
                >
                  <div className="w-6 h-6 rounded-full bg-cyan-600/20 text-cyan-300 font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 border border-cyan-500/30">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="text-slate-200 font-medium">{step.instruction}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center justify-between">
                      <span>Corridor: {step.corridorName}</span>
                      <span className="text-cyan-400 font-bold">{step.distanceKm} km</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowDirectionsModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg"
              >
                Close Directions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

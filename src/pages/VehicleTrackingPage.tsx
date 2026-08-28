import React, { useState, useEffect } from 'react';
import { TrackedVehicle, PriorityLevel, VehicleStatus } from '../types/index.js';
import { api } from '../api/client.js';
import { PriorityBadge, VehicleStatusBadge } from '../components/common/Badge.js';
import { 
  Truck, 
  Search, 
  Filter, 
  Radio, 
  MapPin, 
  Clock, 
  Zap, 
  AlertTriangle, 
  Phone, 
  Navigation,
  CheckCircle,
  RefreshCw
} from 'lucide-react';

interface VehicleTrackingPageProps {
  selectedVehicle?: TrackedVehicle | null;
  onViewOnMap?: (vehicle: TrackedVehicle) => void;
}

export const VehicleTrackingPage: React.FC<VehicleTrackingPageProps> = ({
  selectedVehicle: initialVehicle,
  onViewOnMap
}) => {
  const [vehicles, setVehicles] = useState<TrackedVehicle[]>([]);
  const [activeVehicle, setActiveVehicle] = useState<TrackedVehicle | null>(initialVehicle || null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rerouteModal, setRerouteModal] = useState<boolean>(false);
  const [isRerouting, setIsRerouting] = useState<boolean>(false);

  const fetchVehicles = async () => {
    try {
      const data = await api.getVehicles();
      setVehicles(data);
      if (!activeVehicle && data.length > 0) {
        setActiveVehicle(data[0]);
      } else if (activeVehicle) {
        const updated = data.find(v => v.id === activeVehicle.id);
        if (updated) setActiveVehicle(updated);
      }
    } catch (err) {
      console.error('Error loading vehicles:', err);
    }
  };

  useEffect(() => {
    fetchVehicles();
    const interval = setInterval(fetchVehicles, 4000);
    return () => clearInterval(interval);
  }, [activeVehicle?.id]);

  const handleRerouteVehicle = async () => {
    if (!activeVehicle) return;
    setIsRerouting(true);
    try {
      const res = await api.rerouteVehicle(
        activeVehicle.id,
        'NH-27 / NH-37 Brahmaputra Northbank Corridor',
        'NH-27-ALT',
        'Automated AI Emergency Corridor Swap due to high landslide hazard on NH-6'
      );
      if (res.vehicle) {
        setActiveVehicle(res.vehicle);
        fetchVehicles();
      }
      setRerouteModal(false);
    } catch (err) {
      console.error('Reroute failed:', err);
    } finally {
      setIsRerouting(false);
    }
  };

  const filteredVehicles = vehicles.filter(v => {
    if (priorityFilter !== 'all' && v.cargo.priority !== priorityFilter) return false;
    if (statusFilter !== 'all' && v.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        v.registrationNumber.toLowerCase().includes(q) ||
        v.driverName.toLowerCase().includes(q) ||
        v.cargo.name.toLowerCase().includes(q) ||
        v.destination.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Essential Goods Convoy & Vehicle Telematics
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Surveillance of critical medical, food, and fuel transport with automated geofence corridor monitoring.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search Reg, Driver, Cargo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 focus:border-cyan-500 focus:outline-none w-48"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="HIGH">High Only</option>
            <option value="NORMAL">Normal Only</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="en_route">En Route</option>
            <option value="rerouted">Rerouted</option>
            <option value="delayed">Delayed</option>
            <option value="stopped">Stopped</option>
          </select>
        </div>
      </div>

      {/* Grid: Vehicle List & Detail Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Vehicle List */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Tracked Convoys ({filteredVehicles.length})</span>
            <span className="flex items-center gap-1 text-emerald-400 font-mono">
              <Radio className="w-3 h-3 animate-pulse" /> Live Telemetry
            </span>
          </div>

          <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
            {filteredVehicles.map((vehicle) => {
              const isSelected = activeVehicle?.id === vehicle.id;
              return (
                <div
                  key={vehicle.id}
                  onClick={() => setActiveVehicle(vehicle)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-850 border-cyan-500/60 shadow-lg shadow-cyan-950/40'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-100">{vehicle.registrationNumber}</span>
                        <PriorityBadge priority={vehicle.cargo.priority} size="sm" />
                      </div>
                      <div className="text-xs text-slate-300 font-semibold mt-0.5">{vehicle.cargo.name}</div>
                    </div>
                    <VehicleStatusBadge status={vehicle.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>ETA: <strong className="text-slate-200 font-mono">{Math.floor(vehicle.etaMins / 60)}h {vehicle.etaMins % 60}m</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Navigation className="w-3 h-3 text-slate-500" />
                      <span>Speed: <strong className="text-slate-200 font-mono">{vehicle.speedKmh} km/h</strong></span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 truncate mt-1">
                    To: <span className="text-slate-300 font-medium">{vehicle.destination}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 7 Cols: Active Vehicle Detailed Telemetry Card */}
        {activeVehicle ? (
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30">
                      TELEMETRICS STREAM
                    </span>
                    <PriorityBadge priority={activeVehicle.cargo.priority} />
                  </div>
                  <h3 className="text-lg font-bold font-mono text-white mt-1">
                    {activeVehicle.registrationNumber} ({activeVehicle.cargo.type})
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {onViewOnMap && (
                    <button
                      onClick={() => onViewOnMap(activeVehicle)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>View on GIS</span>
                    </button>
                  )}

                  <button
                    onClick={() => setRerouteModal(true)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Emergency Reroute</span>
                  </button>
                </div>
              </div>

              {/* Cargo Specification Box */}
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 uppercase tracking-wider font-semibold">Manifest Cargo</span>
                  <span className="font-mono font-bold text-slate-200">{activeVehicle.cargo.quantity}</span>
                </div>
                <div className="text-sm font-bold text-emerald-400">{activeVehicle.cargo.name}</div>
                {activeVehicle.cargo.specialHandling && (
                  <div className="text-[11px] text-amber-300 bg-amber-950/30 p-2 rounded border border-amber-500/30">
                    <strong>Handling Instruction:</strong> {activeVehicle.cargo.specialHandling}
                  </div>
                )}
              </div>

              {/* Real-time Telemetry Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Current Speed</span>
                  <div className="text-lg font-bold font-mono text-cyan-400 mt-0.5">{activeVehicle.speedKmh} km/h</div>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">ETA Destination</span>
                  <div className="text-lg font-bold font-mono text-slate-100 mt-0.5">
                    {Math.floor(activeVehicle.etaMins / 60)}h {activeVehicle.etaMins % 60}m
                  </div>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Fuel Level</span>
                  <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">{activeVehicle.fuelLevelPct}%</div>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">GPS Precision</span>
                  <div className="text-lg font-bold font-mono text-emerald-300 mt-0.5">± 3.2 m</div>
                </div>
              </div>

              {/* Route & Driver Profile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Driver Contact</span>
                  <div className="font-bold text-slate-200 text-sm">{activeVehicle.driverName}</div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-mono text-slate-200">{activeVehicle.driverPhone}</span>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Transit Corridor</span>
                  <div className="font-bold text-slate-200">{activeVehicle.routeName}</div>
                  <div className="text-slate-400">Destination: <strong className="text-slate-200">{activeVehicle.destination}</strong></div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500 text-xs">
            Select a vehicle to inspect live telemetry and dispatch controls.
          </div>
        )}
      </div>

      {/* Reroute Confirmation Modal */}
      {rerouteModal && activeVehicle && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-base border-b border-slate-800 pb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Emergency AI Corridor Reroute</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              You are about to transmit an authoritative detour command to vehicle <strong className="text-white font-mono">{activeVehicle.registrationNumber}</strong>.
            </p>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
              <div><strong className="text-slate-400">Current Corridor:</strong> {activeVehicle.routeName}</div>
              <div><strong className="text-emerald-400">Proposed Safe Alternative:</strong> NH-27 / NH-37 Brahmaputra Northbank Corridor</div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRerouteModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleRerouteVehicle}
                disabled={isRerouting}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow"
              >
                {isRerouting ? 'Transmitting Detour...' : 'Confirm & Transmit Reroute'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

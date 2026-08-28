import React, { useState, useEffect } from 'react';
import { EssentialDelivery, PriorityLevel, DeliveryStatus, CargoCategory } from '../types/index.js';
import { api } from '../api/client.js';
import { PriorityBadge } from '../components/common/Badge.js';
import { 
  PackageCheck, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  Hospital, 
  CheckCircle2, 
  ShieldAlert, 
  Truck,
  RefreshCw,
  FileText
} from 'lucide-react';

export const DeliveriesPage: React.FC = () => {
  const [deliveries, setDeliveries] = useState<EssentialDelivery[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // New Order Form state
  const [cargoName, setCargoName] = useState<string>('Liquid Medical Oxygen Cylinders (D-Type x80)');
  const [category, setCategory] = useState<CargoCategory>('Oxygen Cylinders');
  const [priorityLevel, setPriorityLevel] = useState<PriorityLevel>('CRITICAL');
  const [origin, setOrigin] = useState<string>('Guwahati Central Depot, Assam');
  const [destinationFacility, setDestinationFacility] = useState<string>('Civil Hospital Shillong');
  const [destinationDistrict, setDestinationDistrict] = useState<string>('East Khasi Hills');
  const [destinationState, setDestinationState] = useState<string>('Meghalaya');
  const [vehicleReg, setVehicleReg] = useState<string>('AS-01-GC-9104');
  const [corridorCode, setCorridorCode] = useState<string>('NH-6');
  const [allocatedCorridorName, setAllocatedCorridorName] = useState<string>('NH-6 Guwahati-Shillong-Silchar Corridor');
  const [isCreating, setIsCreating] = useState<boolean>(false);

  const fetchDeliveries = async () => {
    try {
      const data = await api.getDeliveries();
      setDeliveries(data);
    } catch (err) {
      console.error('Error loading deliveries:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleCreateDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await api.createDelivery({
        cargoName,
        category,
        priorityLevel,
        origin,
        destinationFacility,
        destinationDistrict,
        state: destinationState,
        vehicleReg,
        allocatedCorridorName,
        status: 'in_transit',
        dispatchTime: new Date().toISOString(),
        estArrival: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
        reliefConsignee: destinationFacility,
        temperatureSensitive: priorityLevel === 'CRITICAL'
      });
      setShowNewModal(false);
      fetchDeliveries();
    } catch (err) {
      console.error('Failed to create delivery order:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const filteredDeliveries = deliveries.filter(d => {
    if (priorityFilter !== 'all' && d.priorityLevel !== priorityFilter) return false;
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        d.cargoName.toLowerCase().includes(q) ||
        d.destinationFacility.toLowerCase().includes(q) ||
        d.vehicleReg.toLowerCase().includes(q) ||
        d.destinationDistrict.toLowerCase().includes(q)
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
            <PackageCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Essential Goods & Emergency Relief Transportation
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Priority manifests for medical oxygen, blood bank coolers, food grains, and disaster relief kits.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/50"
        >
          <Plus className="w-4 h-4" />
          <span>New Priority Dispatch Manifest</span>
        </button>
      </div>

      {/* Filter & Priority Ribbons */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search Supply, Facility, Reg..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 focus:border-emerald-500 focus:outline-none w-56"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="CRITICAL">Critical (Oxygen, Blood, Meds)</option>
            <option value="HIGH">High (Food, Water, Tents)</option>
            <option value="NORMAL">Normal (Standard Cargo)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="in_transit">In Transit</option>
            <option value="arrived">Arrived / Delivered</option>
            <option value="delayed">Delayed</option>
          </select>
        </div>

        <span className="text-slate-400 font-mono text-[11px]">
          Showing {filteredDeliveries.length} manifest orders
        </span>
      </div>

      {/* Deliveries Table / Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredDeliveries.map((del) => (
          <div
            key={del.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
              <div>
                <PriorityBadge priority={del.priorityLevel} size="sm" />
                <h3 className="font-bold text-sm text-slate-100 mt-1.5">{del.cargoName}</h3>
                <span className="text-[10px] text-slate-400 font-mono">{del.category}</span>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-400 capitalize">
                {del.status.replace('_', ' ')}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Destination:</span>
                <span className="font-bold text-slate-200 text-right">{del.destinationFacility}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">District / State:</span>
                <span className="text-slate-300">{del.destinationDistrict}, {del.state}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Assigned Convoy:</span>
                <span className="font-mono text-cyan-400 font-bold">{del.vehicleReg}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Corridor:</span>
                <span className="font-mono text-emerald-300 truncate max-w-[180px]">{del.allocatedCorridorName}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                ETA: {new Date(del.estArrival).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Tracking: {del.trackingCode}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* New Priority Dispatch Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-emerald-400" />
                Create Essential Goods Dispatch Order
              </h3>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateDelivery} className="space-y-3 text-xs text-slate-200">
              <div>
                <label className="block font-semibold mb-1">Manifest Cargo Item *</label>
                <input
                  type="text"
                  value={cargoName}
                  onChange={(e) => setCargoName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Cargo Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CargoCategory)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Oxygen Cylinders">Oxygen Cylinders</option>
                    <option value="Medicines">Medicines & Trauma Kits</option>
                    <option value="Blood & Plasma">Blood & Plasma</option>
                    <option value="Disaster Relief Food">Disaster Relief Food</option>
                    <option value="Drinking Water">Drinking Water</option>
                    <option value="Emergency Shelter Kits">Emergency Shelter Kits</option>
                    <option value="General Commercial">General Commercial</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Priority Classification *</label>
                  <select
                    value={priorityLevel}
                    onChange={(e) => setPriorityLevel(e.target.value as PriorityLevel)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="CRITICAL">CRITICAL (Lifeline Meds/Oxygen)</option>
                    <option value="HIGH">HIGH (Food/Water/Shelter)</option>
                    <option value="NORMAL">NORMAL (Standard Cargo)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Origin Hub</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Assigned Vehicle Reg</label>
                  <input
                    type="text"
                    value={vehicleReg}
                    onChange={(e) => setVehicleReg(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Destination Facility</label>
                  <input
                    type="text"
                    value={destinationFacility}
                    onChange={(e) => setDestinationFacility(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Destination District & State</label>
                  <input
                    type="text"
                    value={`${destinationDistrict}, ${destinationState}`}
                    onChange={(e) => {
                      const parts = e.target.value.split(',');
                      setDestinationDistrict(parts[0]?.trim() || 'District');
                      setDestinationState(parts[1]?.trim() || 'State');
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow"
                >
                  {isCreating ? 'Dispatching...' : 'Authorize & Dispatch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  UserCheck, 
  ShieldCheck, 
  Plane, 
  Train, 
  Anchor, 
  Snowflake, 
  Layers,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { 
  NER_LOGISTICS_HUBS, 
  NER_AIRPORTS, 
  MultiModalHub 
} from '../data/infrastructureData.js';

export const LogisticsHubsPage: React.FC = () => {
  const [filterType, setFilterType] = useState<'all' | 'logistics_hub' | 'airport'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allHubs: MultiModalHub[] = [...NER_LOGISTICS_HUBS, ...NER_AIRPORTS];

  const filteredHubs = allHubs.filter(hub => {
    const matchesType = filterType === 'all' || hub.type === filterType;
    const matchesSearch = !searchQuery || 
      hub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hub.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hub.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hub.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/30 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" /> MULTI-MODAL INFRASTRUCTURE
            </span>
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
              {allHubs.length} HUBS REGISTERED
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Logistics Hubs & Multi-Modal Relief Depots
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Regional Inland Container Depots (ICD), air cargo staging bases, and cold-chain pharmaceutical vaults.
          </p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by city, state, code..."
              className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 w-52"
            />
          </div>

          <div className="flex gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                filterType === 'all' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('logistics_hub')}
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                filterType === 'logistics_hub' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Ground Hubs
            </button>
            <button
              onClick={() => setFilterType('airport')}
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                filterType === 'airport' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Airports
            </button>
          </div>
        </div>
      </div>

      {/* Hub Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHubs.map((hub) => {
          const isAirport = hub.type === 'airport';

          return (
            <div
              key={hub.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    isAirport ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-400' : 'bg-purple-600/20 border border-purple-500/40 text-purple-400'
                  }`}>
                    {isAirport ? <Plane className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-100 line-clamp-1">{hub.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" /> {hub.city}, {hub.state}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                  {hub.code}
                </span>
              </div>

              {/* Specs & Capabilities */}
              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-400">Throughput / Cap:</span>
                  <div className="font-bold text-slate-200">{hub.capacityTonnes} Tonnes</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Status:</span>
                  <div className="font-bold text-emerald-400 capitalize">{hub.operationalStatus.replace('_', ' ')}</div>
                </div>
              </div>

              {/* Special Facilities Badges */}
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {hub.helipadAvailable && (
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Helipad Ready
                  </span>
                )}
                {hub.coldStorageAvailable && (
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-semibold flex items-center gap-1">
                    <Snowflake className="w-3 h-3" /> Cold Vault Stocked
                  </span>
                )}
              </div>

              {/* Contact Liaison */}
              <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-0.5">
                <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <UserCheck className="w-3 h-3 text-slate-400" /> {hub.contactOfficer}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-slate-400">
                  <Phone className="w-3 h-3 text-slate-400" /> {hub.contactPhone}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

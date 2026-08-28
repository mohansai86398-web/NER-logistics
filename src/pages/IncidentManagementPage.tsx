import React, { useState, useEffect } from 'react';
import { FieldIncidentReport, IncidentSeverity, IncidentType } from '../types/index.js';
import { api } from '../api/client.js';
import { SeverityBadge } from '../components/common/Badge.js';
import { useAuth } from '../context/AuthContext.js';
import { 
  AlertOctagon, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  UserCheck, 
  Filter, 
  Camera, 
  ShieldCheck, 
  RefreshCw,
  Search,
  ExternalLink
} from 'lucide-react';

export const IncidentManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [incidents, setIncidents] = useState<FieldIncidentReport[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<FieldIncidentReport | null>(null);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [verifiedFilter, setVerifiedFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchIncidents = async () => {
    try {
      const data = await api.getIncidents();
      setIncidents(data);
      if (!selectedIncident && data.length > 0) {
        setSelectedIncident(data[0]);
      } else if (selectedIncident) {
        const updated = data.find(i => i.id === selectedIncident.id);
        if (updated) setSelectedIncident(updated);
      }
    } catch (err) {
      console.error('Error fetching incidents:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleVerify = async (incidentId: string) => {
    setIsVerifying(true);
    try {
      const updated = await api.verifyIncident(incidentId, currentUser.id, currentUser.name);
      if (updated) {
        setSelectedIncident(updated);
        fetchIncidents();
      }
    } catch (err) {
      console.error('Verification failed:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUpdateStatus = async (incidentId: string, status: string) => {
    try {
      const updated = await api.updateIncidentStatus(incidentId, status);
      if (updated) {
        setSelectedIncident(updated);
        fetchIncidents();
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const filteredIncidents = incidents.filter(inc => {
    if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
    if (verifiedFilter === 'verified' && !inc.verifiedByAdmin) return false;
    if (verifiedFilter === 'pending' && inc.verifiedByAdmin) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        inc.locationName.toLowerCase().includes(q) ||
        inc.incidentType.toLowerCase().includes(q) ||
        inc.district.toLowerCase().includes(q) ||
        inc.reportedByName.toLowerCase().includes(q)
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
            <AlertOctagon className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Field Hazard & Incident Verification Hub
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Admin review for crowd-sourced and field officer hazard captures, passability ratings, and verification.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search Location / Officer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 focus:border-amber-500 focus:outline-none w-48"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-amber-500 focus:outline-none"
          >
            <option value="all">All Severities</option>
            <option value="Critical / Impassable">Critical Impassable</option>
            <option value="Severe">Severe</option>
            <option value="Moderate">Moderate</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={verifiedFilter}
            onChange={(e) => setVerifiedFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-amber-500 focus:outline-none"
          >
            <option value="all">All Verifications</option>
            <option value="pending">Pending Review</option>
            <option value="verified">Admin Verified</option>
          </select>

          <button
            onClick={fetchIncidents}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Grid: Incident List & Verification Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Incident Feed */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Incident Queue ({filteredIncidents.length})</span>
            <span className="text-amber-400 text-[11px] font-semibold">
              {filteredIncidents.filter(i => !i.verifiedByAdmin).length} Awaiting Verification
            </span>
          </div>

          <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
            {filteredIncidents.map((inc) => {
              const isSelected = selectedIncident?.id === inc.id;
              return (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-850 border-amber-500/60 shadow-lg shadow-amber-950/40'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <SeverityBadge severity={inc.severity} />
                        <span className="font-bold text-sm text-slate-100">{inc.incidentType}</span>
                      </div>
                      <div className="text-xs text-slate-300 font-medium mt-1 truncate max-w-[280px]">
                        {inc.locationName}
                      </div>
                    </div>

                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      inc.verifiedByAdmin ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                    }`}>
                      {inc.verifiedByAdmin ? 'Verified' : 'Pending'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{inc.description}</p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800">
                    <span>Officer: <strong className="text-slate-300">{inc.reportedByName}</strong></span>
                    <span className="font-mono">{new Date(inc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 7 Cols: Incident Review & Verification Station */}
        {selectedIncident ? (
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-950 border border-amber-500/30">
                      INCIDENT DOSSIER
                    </span>
                    <SeverityBadge severity={selectedIncident.severity} />
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">
                    {selectedIncident.incidentType} at {selectedIncident.locationName}
                  </h3>
                </div>

                {/* Verification Action */}
                {!selectedIncident.verifiedByAdmin && (
                  <button
                    onClick={() => handleVerify(selectedIncident.id)}
                    disabled={isVerifying}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isVerifying ? 'Verifying...' : 'Authenticate & Verify'}</span>
                  </button>
                )}
              </div>

              {/* Photographic Evidence Viewport */}
              {selectedIncident.photoUrl && (
                <div className="relative rounded-xl overflow-hidden border border-slate-700 group">
                  <img
                    src={selectedIncident.photoUrl}
                    alt="Field evidence"
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <div className="text-xs text-slate-200">
                      <div className="font-bold flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-cyan-400" />
                        Live Field Camera Capture Evidence
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        GPS Tagged: {selectedIncident.lat.toFixed(4)}° N, {selectedIncident.lng.toFixed(4)}° E
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Detailed Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Geographic Metadata</span>
                  <div><strong>District:</strong> {selectedIncident.district}, {selectedIncident.state}</div>
                  <div><strong>Corridor:</strong> {selectedIncident.corridorCode || 'NH Link'}</div>
                  <div><strong>Passability:</strong> <span className="text-amber-400 font-semibold">{selectedIncident.roadStatus}</span></div>
                </div>

                <div className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Field Reporter Profile</span>
                  <div><strong>Officer:</strong> {selectedIncident.reportedByName}</div>
                  <div><strong>Role:</strong> {selectedIncident.reportedByRole}</div>
                  <div>
                    <strong>Verification:</strong>{' '}
                    <span className={selectedIncident.verifiedByAdmin ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                      {selectedIncident.verifiedByAdmin ? `✓ Verified by ${selectedIncident.verifiedByName}` : 'Pending Admin Signoff'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 space-y-1 text-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Field Observation Details</span>
                <p className="text-slate-200 leading-relaxed">{selectedIncident.description}</p>
              </div>

              {/* Status Workflow Actions */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Current Phase: <strong className="text-slate-200 font-mono capitalize">{selectedIncident.status || 'Reported'}</strong></span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedIncident.id, 'clearing')}
                    className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    Mark "Under Clearance"
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedIncident.id, 'resolved')}
                    className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold"
                  >
                    Mark "Resolved & Cleared"
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500 text-xs">
            Select an incident from the queue to view photographic evidence and verify.
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { IncidentReportForm } from '../components/field/IncidentReportForm.js';
import { offlineQueue, OfflineQueuedReport, SyncLogEntry } from '../api/offlineQueue.js';
import { FieldIncidentReport } from '../types/index.js';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';
import { 
  FileText, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle, 
  Clock, 
  Trash2, 
  Send,
  AlertCircle,
  HardDrive,
  MapPin,
  Camera,
  Layers,
  ShieldCheck,
  Smartphone,
  Eye,
  X,
  Radio,
  History,
  Activity,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const FieldReportsPage: React.FC = () => {
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'create' | 'queue' | 'history' | 'radar'>('create');
  const [queuedItems, setQueuedItems] = useState<OfflineQueuedReport[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLogEntry[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [recentReports, setRecentReports] = useState<FieldIncidentReport[]>([]);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [selectedQueueItem, setSelectedQueueItem] = useState<OfflineQueuedReport | null>(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<FieldIncidentReport | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterVerified, setFilterVerified] = useState<string>('all');

  const loadData = async () => {
    try {
      const data = await api.getIncidents();
      setRecentReports(data);
    } catch (err) {
      console.error('History load error:', err);
    }
  };

  useEffect(() => {
    const unsub = offlineQueue.subscribe((queue, online, syncing) => {
      setQueuedItems(queue);
      setIsOnline(online);
      setIsSyncing(syncing);
      setSyncLogs(offlineQueue.getSyncLogs());
    });

    loadData();

    return () => unsub();
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncStatusMsg(null);
    try {
      const syncedCount = await offlineQueue.sync();
      if (syncedCount > 0) {
        setSyncStatusMsg({
          text: `Successfully synchronized ${syncedCount} queued reports with Central Command.`,
          type: 'success'
        });
        await loadData();
      } else {
        setSyncStatusMsg({
          text: 'No pending items to synchronize, or network connection is offline.',
          type: 'info'
        });
      }
    } catch (err) {
      console.error('Manual sync failed:', err);
      setSyncStatusMsg({
        text: 'Synchronization failed. Check network connectivity or server status.',
        type: 'error'
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleSimulatedNetwork = () => {
    const currentSimulated = offlineQueue.isSimulated();
    offlineQueue.setSimulatedNetworkStatus(currentSimulated);
  };

  const handleClearQueue = () => {
    if (window.confirm('Are you sure you want to clear all items in the local offline queue? Unsynced records will be deleted.')) {
      offlineQueue.clearQueue();
      setSelectedQueueItem(null);
    }
  };

  const handleRemoveSingleQueueItem = (id: string) => {
    offlineQueue.removeItem(id);
    if (selectedQueueItem?.id === id) setSelectedQueueItem(null);
  };

  const filteredReports = recentReports.filter(r => {
    if (filterSeverity !== 'all' && r.severity !== filterSeverity) return false;
    if (filterVerified === 'verified' && !r.verifiedByAdmin) return false;
    if (filterVerified === 'pending' && r.verifiedByAdmin) return false;
    return true;
  });

  return (
    <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto pb-12">
      {/* Mobile-Friendly Tactical Header & HUD */}
      <div className="bg-slate-900 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <Smartphone className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  Field Officer Mobile Reporting Unit
                </h1>
                <p className="text-xs text-slate-400">
                  Tactical offline-first hazard capture, GPS telemetry & Central Command synchronization.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions & Live Connection Status Badge */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Offline Simulation Toggle Button */}
            <button
              type="button"
              onClick={handleToggleSimulatedNetwork}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isOnline 
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60' 
                  : 'bg-amber-950/90 border-amber-500/50 text-amber-300 animate-pulse hover:bg-amber-900/60'
              }`}
              title="Click to simulate mountain pass 0G signal loss vs 4G reconnection"
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isOnline ? 'Online (4G / Sat)' : 'Offline (Simulated 0G)'}</span>
              <span className="text-[10px] opacity-75 underline ml-1">Toggle</span>
            </button>

            {/* Sync Queue Badge Button */}
            <button
              type="button"
              onClick={() => setActiveTab('queue')}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                queuedItems.length > 0
                  ? 'bg-cyan-950/90 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/60 ring-1 ring-cyan-500/30'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>{queuedItems.length} Pending Sync</span>
            </button>

            {/* Quick Sync Button */}
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing || !isOnline || queuedItems.length === 0}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>
        </div>

        {/* Global Sync Feedback Toast */}
        {syncStatusMsg && (
          <div className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 animate-fadeIn ${
            syncStatusMsg.type === 'success' ? 'bg-emerald-950 border border-emerald-500/40 text-emerald-200' :
            syncStatusMsg.type === 'error' ? 'bg-red-950 border border-red-500/40 text-red-200' :
            'bg-slate-950 border border-slate-700 text-slate-300'
          }`}>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{syncStatusMsg.text}</span>
            </div>
            <button type="button" onClick={() => setSyncStatusMsg(null)} className="text-slate-400 hover:text-slate-200 p-0.5">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mobile Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'create'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/60'
                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>1. New Incident</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'queue'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-950/60'
                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span className="flex items-center gap-1">
              2. Offline Queue
              {queuedItems.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black">
                  {queuedItems.length}
                </span>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/60'
                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>3. Transmitted ({recentReports.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: New Incident Report Wizard */}
      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <IncidentReportForm
              onSuccess={(report, queued) => {
                if (report) {
                  setRecentReports(prev => [report, ...prev]);
                }
                if (queued) {
                  setActiveTab('queue');
                }
              }}
            />
          </div>

          {/* Right Summary Column: Quick Field Guidance & Recent Activity */}
          <div className="lg:col-span-4 space-y-4">
            {/* Quick Officer Status Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  Field Officer Status
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                  ACTIVE DEPLOYMENT
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Officer Name:</span>
                  <span className="font-semibold">{currentUser.name}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Jurisdiction District:</span>
                  <span className="font-semibold">{currentUser.district || 'East Jaintia Hills, Meghalaya'}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Assigned Corridor:</span>
                  <span className="font-semibold text-amber-300">NH-06 / NH-10 Critical Pass</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Local Cache Engine:</span>
                  <span className="font-semibold text-cyan-300">IndexedDB + LocalStorage</span>
                </div>
              </div>
            </div>

            {/* Offline Protocol Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2.5 text-xs text-slate-300">
              <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-amber-400" />
                NER Mountain Offline Protocol
              </h4>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                In blind valleys and deep river gorges (e.g. Sonapur Tunnel, Sevoke Coronation, Kohima Pass), cellular data automatically halts. Reports enqueued will hold encrypted telemetry and batch-sync with FastAPI once 4G/Satellite connectivity is restored.
              </p>
            </div>

            {/* Quick Jump to GIS Map */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-indigo-500/30 rounded-2xl p-4 shadow-xl space-y-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span className="font-bold text-xs text-slate-200">Main GIS Map Integration</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Verified incidents are dynamically rendered on the Live GIS Map with animated radar hazard pins.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="w-full py-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 rounded-xl text-xs font-semibold text-indigo-300 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Transmitted Reports Log</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Offline Pending Queue & Sync Manager */}
      {activeTab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Queued Reports List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-cyan-400" />
                    Local Storage Offline Queue
                  </h3>
                  <p className="text-xs text-slate-400">
                    Locally persisted reports awaiting synchronization with central FastAPI backend.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-950 text-cyan-300 border border-slate-800">
                    {queuedItems.length} Enqueued
                  </span>
                  {queuedItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearQueue}
                      className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 text-xs transition-colors"
                      title="Clear All Enqueued"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {queuedItems.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <div className="font-bold text-sm text-slate-200">Offline Queue is Empty</div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    All field incident reports have been successfully synchronized with the central logistics server.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('create')}
                    className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Create New Incident Report</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {queuedItems.map((item) => {
                    const isSelected = selectedQueueItem?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedQueueItem(item)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isSelected
                            ? 'bg-slate-800/90 border-cyan-500 ring-1 ring-cyan-500/40 shadow-lg'
                            : 'bg-slate-950/80 border-amber-500/40 hover:border-amber-500/80'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-950 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Pending Synchronization
                            </span>
                            <span className="font-bold text-xs text-slate-200">
                              {item.data.incidentType}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">
                            {new Date(item.queuedAt).toLocaleTimeString()}
                          </span>
                        </div>

                        <div className="text-xs text-slate-300 font-medium">
                          {item.data.locationName}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                          <div className="flex items-center gap-2">
                            <span>Severity: <strong className="text-amber-300">{item.data.severity}</strong></span>
                            <span>•</span>
                            <span>Road: <strong className="text-cyan-300">{item.data.roadStatus}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
                            <MapPin className="w-3 h-3 text-emerald-400" />
                            <span>{item.data.lat.toFixed(4)}, {item.data.lng.toFixed(4)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Sync Actions Bar */}
              {queuedItems.length > 0 && (
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-400">
                    Auto-sync triggers when network returns online.
                  </div>
                  <button
                    type="button"
                    onClick={handleManualSync}
                    disabled={isSyncing || !isOnline}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-950/60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Synchronizing Batch...' : 'Sync All Pending Now'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Selected Queued Item Inspector & Sync Audit Log */}
          <div className="lg:col-span-5 space-y-4">
            {/* Inspector Card */}
            {selectedQueueItem ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    Enqueued Snapshot Details
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedQueueItem(null)}
                    className="text-slate-400 hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {selectedQueueItem.data.photoUrl && (
                  <div className="w-full h-36 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                    <img
                      src={selectedQueueItem.data.photoUrl}
                      alt="Enqueued Hazard Photo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Client UUID:</span>
                    <span className="font-mono text-slate-300 text-[10px]">{selectedQueueItem.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Location:</span>
                    <span className="font-semibold text-slate-200">{selectedQueueItem.data.locationName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Coordinates:</span>
                    <span className="font-mono text-emerald-400">{selectedQueueItem.data.lat}, {selectedQueueItem.data.lng}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Road Passability:</span>
                    <span className="font-semibold text-cyan-300">{selectedQueueItem.data.roadStatus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Severity:</span>
                    <span className="font-semibold text-red-300">{selectedQueueItem.data.severity}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
                    <strong>Observation:</strong> {selectedQueueItem.data.description}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleRemoveSingleQueueItem(selectedQueueItem.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-300 text-xs font-semibold flex items-center gap-1 border border-red-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
                <Eye className="w-6 h-6 text-slate-500 mx-auto mb-1.5" />
                <span>Select any enqueued record on the left to inspect its photo, coordinates, and telemetry snapshot.</span>
              </div>
            )}

            {/* Sync Activity & Telemetry Log */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2.5">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-indigo-400" />
                Synchronization History & Logs
              </span>

              <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs pr-1">
                {syncLogs.length === 0 ? (
                  <div className="p-3 text-center text-slate-500 text-[11px]">
                    No synchronization events logged in this session yet.
                  </div>
                ) : (
                  syncLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-start gap-2 text-[11px]"
                    >
                      <CheckCircle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        log.status === 'SUCCESS' ? 'text-emerald-400' : 'text-red-400'
                      }`} />
                      <div className="flex-1">
                        <div className="text-slate-200 font-medium">{log.message}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Transmitted Field Reports & Verification History */}
      {activeTab === 'history' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-400" />
                Transmitted Incident Reports Log
              </h3>
              <p className="text-xs text-slate-400">
                All field reports synchronized with central database and their current admin verification status.
              </p>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">All Severities</option>
                <option value="Critical / Impassable">Critical</option>
                <option value="Severe">Severe</option>
                <option value="Moderate">Moderate</option>
                <option value="Low">Low</option>
              </select>

              <select
                value={filterVerified}
                onChange={(e) => setFilterVerified(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="verified">Verified by Admin</option>
                <option value="pending">Pending Verification</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                onClick={() => setSelectedHistoryItem(report)}
                className="bg-slate-950/90 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-3.5 space-y-2.5 transition-all cursor-pointer group shadow-sm"
              >
                {report.photoUrl && (
                  <div className="w-full h-32 rounded-lg overflow-hidden border border-slate-800 bg-slate-900 group-hover:border-indigo-500/40 transition-colors">
                    <img src={report.photoUrl} alt="Report Evidence" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-200 truncate">
                    {report.incidentType}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    report.verifiedByAdmin 
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/30' 
                      : 'bg-amber-950 text-amber-300 border-amber-500/30'
                  }`}>
                    {report.verifiedByAdmin ? '✓ Verified' : '⏳ Review Pending'}
                  </span>
                </div>

                <div className="text-xs text-slate-300 font-medium truncate">
                  {report.locationName}
                </div>

                <div className="text-[11px] text-slate-400 line-clamp-2">
                  {report.description}
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>{report.corridorCode || 'NER-Corridor'}</span>
                  <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Detail Modal */}
      {selectedHistoryItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base text-slate-100">
                  {selectedHistoryItem.incidentType} Report Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHistoryItem(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedHistoryItem.photoUrl && (
              <div className="w-full h-48 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                <img src={selectedHistoryItem.photoUrl} alt="Report Evidence" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Location:</span>
                <span className="font-semibold text-slate-200">{selectedHistoryItem.locationName}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Corridor & District:</span>
                <span className="font-semibold text-slate-200">{selectedHistoryItem.corridorCode} • {selectedHistoryItem.district}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Severity:</span>
                <span className="font-semibold text-red-300">{selectedHistoryItem.severity}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Road Passability:</span>
                <span className="font-semibold text-cyan-300">{selectedHistoryItem.roadStatus}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
              <span className="font-bold text-slate-400 text-[10px] uppercase">Field Observation:</span>
              <p className="leading-relaxed">{selectedHistoryItem.description}</p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
              <span>Reported by: <strong className="text-slate-200">{selectedHistoryItem.reportedByName}</strong></span>
              <span className={`px-2 py-0.5 rounded font-semibold ${
                selectedHistoryItem.verifiedByAdmin ? 'text-emerald-400 bg-emerald-950' : 'text-amber-400 bg-amber-950'
              }`}>
                {selectedHistoryItem.verifiedByAdmin ? 'Admin Verified' : 'Pending Review'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

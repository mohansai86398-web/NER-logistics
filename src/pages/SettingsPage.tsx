import React, { useState } from 'react';
import { 
  Settings, 
  Sliders, 
  ShieldCheck, 
  Database, 
  Wifi, 
  Save, 
  CheckCircle,
  Radio,
  Server,
  Sun,
  Moon,
  Palette
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../context/ThemeContext.js';

export const SettingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [landslideThreshold, setLandslideThreshold] = useState<number>(60);
  const [healthCriticalThreshold, setHealthCriticalThreshold] = useState<number>(35);
  const [telemetryInterval, setTelemetryInterval] = useState<number>(4);
  const [autoRerouteEnabled, setAutoRerouteEnabled] = useState<boolean>(true);
  const [offlineSyncInterval, setOfflineSyncInterval] = useState<number>(10);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">
            Platform Configuration & System Telemetry Controls
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Government authority thresholds, automated AI rerouting triggers, and network sync parameters.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>Configuration parameters updated and broadcasted to edge telematics nodes.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Appearance & Interface Theme */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Palette className="w-4 h-4 text-cyan-400" />
            Display Appearance & Visual Theme
          </h3>

          <p className="text-xs text-slate-400">
            Select your preferred visual mode for the GIS mapping canvas, tactical dispatch board, and analytical widgets. Preference is saved locally.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Dark Theme Card */}
            <div
              onClick={() => setTheme('dark')}
              className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                theme === 'dark'
                  ? 'border-emerald-500 bg-emerald-950/20 ring-1 ring-emerald-500/50'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-indigo-400 shadow">
                  <Moon className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <span>Tactical Dark Mode</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">DEFAULT</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    High contrast dark matter map & night operations
                  </div>
                </div>
              </div>
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                theme === 'dark' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-600'
              }`}>
                {theme === 'dark' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
              </div>
            </div>

            {/* Light Theme Card */}
            <div
              onClick={() => setTheme('light')}
              className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                theme === 'light'
                  ? 'border-emerald-500 bg-emerald-950/20 ring-1 ring-emerald-500/50'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow">
                  <Sun className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100">
                    Daylight Light Mode
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Clean high-visibility daylight GIS & field overview
                  </div>
                </div>
              </div>
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                theme === 'light' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-600'
              }`}>
                {theme === 'light' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
              </div>
            </div>
          </div>
        </div>

        {/* Risk Thresholds */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            Operational Risk Thresholds
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-200">
            <div className="space-y-1">
              <label className="block font-semibold">Landslide Alert Trigger Threshold: <strong className="text-red-400">{landslideThreshold}%</strong></label>
              <p className="text-[11px] text-slate-400">Routes exceeding this risk will trigger automatic broadcast to convoy operators.</p>
              <input
                type="range"
                min={30}
                max={90}
                value={landslideThreshold}
                onChange={(e) => setLandslideThreshold(Number(e.target.value))}
                className="w-full accent-red-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold">Critical Route Health Floor: <strong className="text-amber-400">&lt; {healthCriticalThreshold}/100</strong></label>
              <p className="text-[11px] text-slate-400">Corridors scoring below this threshold are marked "Impassable / Detour Required".</p>
              <input
                type="range"
                min={15}
                max={60}
                value={healthCriticalThreshold}
                onChange={(e) => setHealthCriticalThreshold(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRerouteEnabled}
                onChange={(e) => setAutoRerouteEnabled(e.target.checked)}
                className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-0"
              />
              <span className="text-xs font-semibold text-slate-200">
                Enable Automated AI Detour Recommendations for Critical Medical Convoys
              </span>
            </label>
          </div>
        </div>

        {/* Telematics & Edge Sync */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Radio className="w-4 h-4 text-cyan-400" />
            Telematics & Offline Sync Protocols
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-200">
            <div className="space-y-1">
              <label className="block font-semibold">GPS Telematics Ping Interval: <strong className="text-cyan-400">{telemetryInterval} seconds</strong></label>
              <input
                type="number"
                min={2}
                max={30}
                value={telemetryInterval}
                onChange={(e) => setTelemetryInterval(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold">Offline Queue Auto-Sync Interval: <strong className="text-emerald-400">{offlineSyncInterval} seconds</strong></label>
              <input
                type="number"
                min={5}
                max={60}
                value={offlineSyncInterval}
                onChange={(e) => setOfflineSyncInterval(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* System Diagnostics */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Server className="w-4 h-4 text-indigo-400" />
            Infrastructure & Database Status
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400">Database Engine</span>
              <div className="font-mono text-emerald-400 font-bold mt-0.5">PostGIS Vector</div>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400">WebSocket Service</span>
              <div className="font-mono text-emerald-400 font-bold mt-0.5">Connected (Port 3000)</div>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400">AI XAI Engine</span>
              <div className="font-mono text-indigo-400 font-bold mt-0.5">Multi-Factor Heuristic</div>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400">Active Jurisdiction</span>
              <div className="font-mono text-slate-200 font-bold mt-0.5">8 NE States</div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Commit Configuration Changes</span>
        </button>
      </form>
    </div>
  );
};

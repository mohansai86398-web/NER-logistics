import React from 'react';
import { useAlerts } from '../context/AlertContext.js';
import { 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  ShieldAlert, 
  Flame, 
  Clock, 
  MapPin,
  CheckCheck
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { alerts, markAsRead, markAllAsRead, unreadCount, unreadCriticalCount } = useAlerts();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Emergency Alerts & Operational Broadcasts
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time critical corridor stoppages, weather warnings, and urgent convoy notices.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-400 font-mono">
            {unreadCriticalCount > 0 && (
              <span className="text-red-400 font-bold mr-2">
                {unreadCriticalCount} Critical
              </span>
            )}
            <span>{unreadCount} Total Unread</span>
          </div>

          <button
            onClick={markAllAsRead}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <CheckCheck className="w-4 h-4 text-emerald-400" />
            <span>Acknowledge All</span>
          </button>
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-2.5">
        {alerts.map((alert) => {
          const isCritical = alert.severity === 'critical';
          const isWarning = alert.severity === 'warning';

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-xl border transition-all ${
                !alert.read
                  ? isCritical
                    ? 'bg-red-950/30 border-red-500/50 shadow-lg shadow-red-950/30'
                    : 'bg-amber-950/20 border-amber-500/40 shadow-md shadow-amber-950/20'
                  : 'bg-slate-900 border-slate-800 opacity-80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    isCritical ? 'bg-red-950 text-red-400 border border-red-500/40' :
                    isWarning ? 'bg-amber-950 text-amber-400 border border-amber-500/40' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {isCritical ? <Flame className="w-5 h-5 animate-pulse" /> : <AlertTriangle className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono ${
                        isCritical ? 'bg-red-900/60 text-red-200' : 'bg-amber-900/60 text-amber-200'
                      }`}>
                        {alert.severity} • {alert.type.replace('_', ' ')}
                      </span>
                      {alert.corridorCode && (
                        <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                          {alert.corridorCode}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-100 mt-1">{alert.title}</h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{alert.message}</p>
                    {alert.locationName && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Location: {alert.locationName}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <span className="text-[11px] text-slate-500 font-mono">
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>

                  {!alert.read && (
                    <button
                      onClick={() => markAsRead(alert.id)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-medium border border-slate-700 transition-colors"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
import { PriorityLevel, RouteStatus, IncidentSeverity, VehicleStatus } from '../../types/index.js';

interface PriorityBadgeProps {
  priority: PriorityLevel;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  switch (priority) {
    case 'CRITICAL':
      return (
        <span className={`inline-flex items-center gap-1 font-semibold rounded border border-red-500/40 bg-red-500/10 text-red-400 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          CRITICAL
        </span>
      );
    case 'HIGH':
      return (
        <span className={`inline-flex items-center gap-1 font-semibold rounded border border-amber-500/40 bg-amber-500/10 text-amber-300 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          HIGH
        </span>
      );
    case 'NORMAL':
    default:
      return (
        <span className={`inline-flex items-center gap-1 font-medium rounded border border-slate-700 bg-slate-800 text-slate-300 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          NORMAL
        </span>
      );
  }
};

interface RouteStatusBadgeProps {
  status: RouteStatus;
  size?: 'sm' | 'md';
}

export const RouteStatusBadge: React.FC<RouteStatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  switch (status) {
    case 'open':
      return (
        <span className={`inline-flex items-center gap-1.5 font-semibold rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          OPEN / PASSABLE
        </span>
      );
    case 'caution':
      return (
        <span className={`inline-flex items-center gap-1.5 font-semibold rounded border border-amber-500/30 bg-amber-500/10 text-amber-300 ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          CAUTION / SLOW
        </span>
      );
    case 'high_risk':
      return (
        <span className={`inline-flex items-center gap-1.5 font-semibold rounded border border-orange-500/40 bg-orange-500/15 text-orange-300 ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
          HIGH RISK
        </span>
      );
    case 'blocked':
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 font-bold rounded border border-red-500/50 bg-red-500/20 text-red-300 ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          BLOCKED / CLOSED
        </span>
      );
  }
};

interface SeverityBadgeProps {
  severity: IncidentSeverity;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  switch (severity) {
    case 'Critical / Impassable':
      return (
        <span className="px-2 py-0.5 text-xs font-bold rounded border border-red-500 bg-red-950/80 text-red-300 uppercase tracking-wider">
          CRITICAL IMPASSABLE
        </span>
      );
    case 'Severe':
      return (
        <span className="px-2 py-0.5 text-xs font-semibold rounded border border-orange-500/60 bg-orange-950/60 text-orange-300">
          SEVERE
        </span>
      );
    case 'Moderate':
      return (
        <span className="px-2 py-0.5 text-xs font-medium rounded border border-amber-500/50 bg-amber-950/40 text-amber-300">
          MODERATE
        </span>
      );
    case 'Low':
    default:
      return (
        <span className="px-2 py-0.5 text-xs font-medium rounded border border-slate-700 bg-slate-800 text-slate-400">
          LOW
        </span>
      );
  }
};

interface VehicleStatusBadgeProps {
  status: VehicleStatus;
}

export const VehicleStatusBadge: React.FC<VehicleStatusBadgeProps> = ({ status }) => {
  switch (status) {
    case 'en_route':
      return (
        <span className="px-2 py-0.5 text-xs font-medium rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          En Route
        </span>
      );
    case 'rerouted':
      return (
        <span className="px-2 py-0.5 text-xs font-semibold rounded border border-indigo-500/40 bg-indigo-500/15 text-indigo-300">
          AI Rerouted
        </span>
      );
    case 'delayed':
      return (
        <span className="px-2 py-0.5 text-xs font-medium rounded border border-amber-500/30 bg-amber-500/10 text-amber-300">
          Delayed
        </span>
      );
    case 'stopped':
      return (
        <span className="px-2 py-0.5 text-xs font-medium rounded border border-red-500/40 bg-red-500/10 text-red-400">
          Convoy Stoppage
        </span>
      );
    case 'delivered':
    default:
      return (
        <span className="px-2 py-0.5 text-xs font-medium rounded border border-slate-700 bg-slate-800 text-slate-400">
          Delivered
        </span>
      );
  }
};

import React from 'react';
import { RouteFactors } from '../../types/index.js';
import { CloudRain, Waves, Mountain, ShieldCheck, Activity, Clock, Car, Navigation } from 'lucide-react';

interface RouteHealthGaugeProps {
  score: number;
  factors: RouteFactors;
  routeName?: string;
  corridorCode?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RouteHealthGauge: React.FC<RouteHealthGaugeProps> = ({
  score,
  factors,
  routeName,
  corridorCode,
  size = 'md'
}) => {
  // Score color spectrum
  const getScoreColor = (val: number) => {
    if (val >= 75) return { stroke: '#22c55e', text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', label: 'OPTIMAL / SAFE' };
    if (val >= 50) return { stroke: '#eab308', text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', label: 'MODERATE RISK' };
    if (val >= 30) return { stroke: '#f97316', text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', label: 'HIGH VULNERABILITY' };
    return { stroke: '#ef4444', text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/40', label: 'CRITICAL / BLOCKED' };
  };

  const status = getScoreColor(score);
  const radius = size === 'lg' ? 56 : size === 'md' ? 44 : 32;
  const strokeWidth = size === 'lg' ? 10 : size === 'md' ? 8 : 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const factorItems = [
    { label: 'Landslide Risk', value: factors.landslideRisk, icon: Mountain, isRisk: true, weight: '25%' },
    { label: 'Monsoon Rainfall Risk', value: factors.rainfallRisk, icon: CloudRain, isRisk: true, weight: '20%' },
    { label: 'Floodplain Risk', value: factors.floodRisk, icon: Waves, isRisk: true, weight: '20%' },
    { label: 'Roadbed Quality', value: factors.roadCondition, icon: Navigation, isRisk: false, weight: '15%' },
    { label: 'Historical Incidents', value: factors.historicalIncidents, icon: Clock, isRisk: true, weight: '10%' },
    { label: 'Field Verification', value: factors.fieldVerification, icon: ShieldCheck, isRisk: false, weight: '5%' },
    { label: 'Traffic Density', value: factors.traffic, icon: Car, isRisk: true, weight: '5%' }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
      {/* Header */}
      {routeName && (
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div>
            <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider font-bold">
              {corridorCode || 'CORRIDOR HEALTH'}
            </span>
            <h3 className="text-sm font-bold text-slate-100 leading-tight">{routeName}</h3>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded font-bold uppercase tracking-wider border ${status.bg} ${status.text} ${status.border}`}>
            {status.label}
          </span>
        </div>
      )}

      {/* Main Radial Score & Factor Breakdown Grid */}
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* SVG Radial Score Meter */}
        <div className="relative flex flex-col items-center justify-center shrink-0">
          <svg
            className="transform -rotate-90"
            width={radius * 2 + strokeWidth * 2 + 10}
            height={radius * 2 + strokeWidth * 2 + 10}
          >
            <circle
              cx={(radius * 2 + strokeWidth * 2 + 10) / 2}
              cy={(radius * 2 + strokeWidth * 2 + 10) / 2}
              r={radius}
              stroke="#1e293b"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <circle
              cx={(radius * 2 + strokeWidth * 2 + 10) / 2}
              cy={(radius * 2 + strokeWidth * 2 + 10) / 2}
              r={radius}
              stroke={status.stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`font-extrabold font-mono tracking-tight leading-none ${size === 'lg' ? 'text-3xl' : 'text-2xl'} ${status.text}`}>
              {score}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">/ 100</span>
          </div>

          <span className="text-[11px] font-bold text-slate-300 mt-2">Route Health Score</span>
        </div>

        {/* 8-Factor Progress Bars */}
        <div className="flex-1 w-full space-y-2.5">
          <div className="text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
            <span>Terrain & Climate Factor Breakdown</span>
            <span className="text-[11px] text-slate-400 font-mono">Weighted Model</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {factorItems.map((item, idx) => {
              const Icon = item.icon;
              // For risk factors: high value = red/orange. For quality/verification: high value = green.
              const barColor = item.isRisk
                ? item.value > 65 ? 'bg-red-500' : item.value > 40 ? 'bg-amber-400' : 'bg-emerald-500'
                : item.value >= 75 ? 'bg-emerald-500' : item.value >= 50 ? 'bg-amber-400' : 'bg-red-500';

              return (
                <div key={idx} className="bg-slate-950/60 p-2 rounded border border-slate-800/80">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                      <Icon className="w-3.5 h-3.5 text-slate-400" />
                      {item.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 font-mono">({item.weight})</span>
                      <span className="font-mono font-bold text-slate-200 text-xs">{item.value}%</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

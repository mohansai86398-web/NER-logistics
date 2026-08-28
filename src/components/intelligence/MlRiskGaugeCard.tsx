import React from 'react';
import { 
  AlertTriangle, 
  ShieldCheck, 
  Mountain, 
  Waves, 
  Car, 
  Clock, 
  Sparkles,
  Info,
  CheckCircle2,
  TrendingUp,
  AlertOctagon
} from 'lucide-react';

interface MlRiskGaugeCardProps {
  title: string;
  type: 'landslide' | 'flood' | 'disruption' | 'delay';
  value: number | string; // e.g. 84.5% or +4h 15m
  numericValue?: number; // 0-100 for gauge
  category: string; // LOW, MODERATE, HIGH, SEVERE, OPEN, DELAY_LIKELY, CRITICAL_HAZARD, BLOCKED
  confidence: number; // e.g. 95.8%
  primaryTrigger?: string;
  contributingFactors?: { factor: string; value?: string; impact?: string; weight_pct?: number; description?: string }[];
  recommendedAction?: string;
  isDemoData?: boolean;
}

export const MlRiskGaugeCard: React.FC<MlRiskGaugeCardProps> = ({
  title,
  type,
  value,
  numericValue = 0,
  category,
  confidence,
  primaryTrigger,
  contributingFactors = [],
  recommendedAction,
  isDemoData = true
}) => {
  // Category styling
  const getCategoryTheme = (cat: string) => {
    switch (cat.toUpperCase()) {
      case 'SEVERE':
      case 'BLOCKED':
        return {
          badgeBg: 'bg-red-950/90 text-red-300 border-red-500/50',
          accent: 'text-red-400',
          barColor: 'bg-red-500',
          icon: AlertOctagon,
          glow: 'shadow-red-950/30'
        };
      case 'HIGH':
      case 'CRITICAL_HAZARD':
        return {
          badgeBg: 'bg-orange-950/90 text-orange-300 border-orange-500/50',
          accent: 'text-orange-400',
          barColor: 'bg-orange-500',
          icon: AlertTriangle,
          glow: 'shadow-orange-950/30'
        };
      case 'MODERATE':
      case 'DELAY_LIKELY':
        return {
          badgeBg: 'bg-amber-950/90 text-amber-300 border-amber-500/50',
          accent: 'text-amber-400',
          barColor: 'bg-amber-500',
          icon: Clock,
          glow: 'shadow-amber-950/20'
        };
      case 'LOW':
      case 'OPEN':
      case 'ON_TIME':
      default:
        return {
          badgeBg: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50',
          accent: 'text-emerald-400',
          barColor: 'bg-emerald-500',
          icon: CheckCircle2,
          glow: 'shadow-emerald-950/20'
        };
    }
  };

  const theme = getCategoryTheme(category);
  const CatIcon = theme.icon;

  const getTypeIcon = () => {
    switch (type) {
      case 'landslide':
        return <Mountain className="w-4 h-4 text-amber-400" />;
      case 'flood':
        return <Waves className="w-4 h-4 text-cyan-400" />;
      case 'disruption':
        return <Car className="w-4 h-4 text-orange-400" />;
      case 'delay':
        return <Clock className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg ${theme.glow} flex flex-col justify-between relative overflow-hidden`}>
      {/* Demo watermark tag */}
      {isDemoData && (
        <div className="absolute top-2 right-2 flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-800 text-slate-400">
          <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
          <span>DEMO/SIMULATED</span>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2 pr-28">
          <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 shrink-0">
            {getTypeIcon()}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide leading-tight">
              {title}
            </h4>
            <span className="text-[10px] text-slate-400">Baseline ML Neural Model</span>
          </div>
        </div>

        {/* Primary Metric & Category Row */}
        <div className="flex items-baseline justify-between mt-3 mb-2 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80">
          <div>
            <span className="text-2xl font-black font-mono tracking-tight text-white">
              {typeof value === 'number' ? `${value}%` : value}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {type === 'delay' ? 'Expected Transit Impact' : 'Disruption Risk Index'}
            </span>
          </div>

          <div className="text-right">
            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded border font-mono ${theme.badgeBg}`}>
              <CatIcon className="w-3 h-3" />
              {category.replace('_', ' ')}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">
              Confidence: <strong className="text-emerald-400 font-mono">{confidence}%</strong>
            </span>
          </div>
        </div>

        {/* Progress Bar for Numeric Values */}
        {numericValue !== undefined && type !== 'delay' && (
          <div className="space-y-1 mb-3">
            <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
              <div
                className={`h-full ${theme.barColor} transition-all duration-700 ease-out`}
                style={{ width: `${Math.min(100, Math.max(0, numericValue))}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400">
              <span>0% (Safe)</span>
              <span>50% (Caution)</span>
              <span>100% (Critical)</span>
            </div>
          </div>
        )}

        {/* Primary Trigger */}
        {primaryTrigger && (
          <div className="text-xs text-slate-300 bg-slate-950/50 px-2.5 py-1.5 rounded border border-slate-800/60 mb-2.5 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate">
              <strong>Dominant Trigger:</strong> {primaryTrigger}
            </span>
          </div>
        )}

        {/* Main Contributing Factors */}
        {contributingFactors.length > 0 && (
          <div className="space-y-1.5 my-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Top Contributing Risk Weights</span>
              <span className="text-slate-400 font-mono">Attribution</span>
            </div>
            <div className="space-y-1">
              {contributingFactors.slice(0, 3).map((f, i) => (
                <div key={i} className="flex items-center justify-between text-[11px] bg-slate-950/40 px-2 py-1 rounded border border-slate-800/50">
                  <span className="text-slate-300 truncate max-w-[200px]">{f.factor}</span>
                  <div className="flex items-center gap-1.5">
                    {f.value && <span className="font-mono text-[10px] text-slate-400">{f.value}</span>}
                    {f.weight_pct && (
                      <span className="font-mono text-[10px] font-bold text-indigo-300 px-1 rounded bg-indigo-950/80">
                        {f.weight_pct}%
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommended Action */}
      {recommendedAction && (
        <div className="mt-3 pt-2.5 border-t border-slate-800 text-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-indigo-400" />
            <span>Recommended Tactical Action</span>
          </div>
          <p className="text-[11px] text-slate-300 bg-slate-950/80 p-2 rounded border border-slate-800/80 leading-relaxed">
            {recommendedAction}
          </p>
        </div>
      )}
    </div>
  );
};

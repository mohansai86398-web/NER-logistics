import React from 'react';
import { AiRouteRecommendation, PriorityLevel } from '../../types/index.js';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  TrendingUp, 
  Zap,
  HelpCircle
} from 'lucide-react';
import { PriorityBadge } from '../common/Badge.js';

interface AiAlternativeCardProps {
  recommendation: AiRouteRecommendation;
  priorityLevel?: PriorityLevel;
  onApplyRoute?: (routeId: string) => void;
}

export const AiAlternativeCard: React.FC<AiAlternativeCardProps> = ({
  recommendation,
  priorityLevel = 'CRITICAL',
  onApplyRoute
}) => {
  const isSafer = recommendation.riskReductionPct > 0;

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
      {/* Background AI Accent Gradient */}
      <div className="absolute top-0 right-0 w-80 h-32 bg-indigo-500/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-500/40 text-indigo-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-900/60 text-indigo-300 border border-indigo-500/30 font-mono">
                AI ROUTE RECOMMENDATION
              </span>
              <PriorityBadge priority={priorityLevel} size="sm" />
            </div>
            <h3 className="text-base font-bold text-slate-100 mt-0.5">
              {recommendation.recommendationTitle}
            </h3>
          </div>
        </div>

        {onApplyRoute && (
          <button
            onClick={() => onApplyRoute(recommendation.recommendedRouteId)}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md hover:shadow-emerald-950"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Apply Recommendation</span>
          </button>
        )}
      </div>

      {/* Side-by-Side Comparison Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Current Route */}
        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-red-900/40 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Current Route (High Risk)</span>
            <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-red-950 text-red-300 border border-red-500/40">
              Risk: {recommendation.sourceRiskPct}%
            </span>
          </div>
          <div className="font-bold text-sm text-slate-200 truncate">{recommendation.sourceRouteName}</div>
          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-900">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              Travel Time: <strong className="text-slate-200 font-mono">{Math.floor(recommendation.sourceDurationMins / 60)}h {recommendation.sourceDurationMins % 60}m</strong>
            </span>
            <span>Health: <strong className="text-red-400 font-mono">{recommendation.sourceHealthScore}/100</strong></span>
          </div>
        </div>

        {/* Recommended Alternative Route */}
        <div className="bg-emerald-950/30 p-3.5 rounded-lg border border-emerald-500/40 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> AI Recommended Corridor
            </span>
            <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
              Risk: {recommendation.recommendedRiskPct}%
            </span>
          </div>
          <div className="font-bold text-sm text-slate-100 truncate">{recommendation.recommendedRouteName}</div>
          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-900/80">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Travel Time: <strong className="text-slate-100 font-mono">{Math.floor(recommendation.recommendedDurationMins / 60)}h {recommendation.recommendedDurationMins % 60}m</strong>
            </span>
            <span>Health: <strong className="text-emerald-400 font-mono">{recommendation.recommendedHealthScore}/100</strong></span>
          </div>
        </div>
      </div>

      {/* Explainable AI: Why the AI selected this route */}
      <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            Explainable AI (XAI) Rationale
          </h4>
          <span className="text-[10px] font-mono text-emerald-400">
            +{recommendation.riskReductionPct}% Safety Margin
          </span>
        </div>

        <ul className="space-y-1.5 text-xs text-slate-300">
          {recommendation.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>

        {/* Priority Consideration Note */}
        {recommendation.priorityConsideration && (
          <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-amber-300 flex items-start gap-1.5 bg-amber-950/20 p-2 rounded border border-amber-500/20">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>{recommendation.priorityConsideration}</span>
          </div>
        )}
      </div>
    </div>
  );
};

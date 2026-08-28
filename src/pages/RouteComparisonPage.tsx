import React, { useState } from 'react';
import { 
  GitCompare, 
  Navigation, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Building2, 
  Hospital,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Layers,
  MapPin
} from 'lucide-react';
import { ROUTE_COMPARISONS, RoutePairComparison, RouteComparisonOption } from '../data/infrastructureData.js';
import { HighwayRoute } from '../types/index.js';

interface RouteComparisonPageProps {
  onNavigate: (page: string) => void;
  onSelectRoute?: (route: HighwayRoute) => void;
}

export const RouteComparisonPage: React.FC<RouteComparisonPageProps> = ({ onNavigate }) => {
  const [selectedPairIndex, setSelectedPairIndex] = useState<number>(0);
  const currentPair = ROUTE_COMPARISONS[selectedPairIndex];
  const [selectedOption, setSelectedOption] = useState<RouteComparisonOption>(currentPair.routes[0]);

  const handlePairChange = (idx: number) => {
    setSelectedPairIndex(idx);
    setSelectedOption(ROUTE_COMPARISONS[idx].routes[0]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <GitCompare className="w-3.5 h-3.5" /> MULTI-CORRIDOR MATRIX
            </span>
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI DECISION SUPPORT
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Route Comparison & AI Lifeline Evaluator
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time multi-path risk scoring, terrain passability, bridge integrity, and emergency facility coverage.
          </p>
        </div>

        {/* Origin-Destination Selector */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
          <MapPin className="w-4 h-4 text-emerald-400 ml-1.5" />
          <div className="flex gap-1">
            {ROUTE_COMPARISONS.map((pair, idx) => (
              <button
                key={idx}
                onClick={() => handlePairChange(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedPairIndex === idx
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {pair.origin} &rarr; {pair.destination}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Grid & Detailed AI Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Route Comparison Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
            <span>Available Alternative Corridors</span>
            <span className="text-slate-500">({currentPair.routes.length} options evaluated)</span>
          </div>

          <div className="space-y-3">
            {currentPair.routes.map((route) => {
              const isSelected = selectedOption.id === route.id;
              const isBest = route.recommendationBadge === 'Best Route';
              const isAvoid = route.recommendationBadge === 'Avoid';

              return (
                <div
                  key={route.id}
                  onClick={() => setSelectedOption(route)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xl'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-3 h-3 rounded-full ${
                        isBest ? 'bg-emerald-500 ring-4 ring-emerald-500/20' :
                        isAvoid ? 'bg-red-500' : 'bg-amber-500'
                      }`} />
                      <div>
                        <div className="text-sm font-bold text-slate-100 flex items-center gap-2">
                          {route.name}
                          <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                            isBest ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' :
                            isAvoid ? 'bg-red-950 text-red-300 border border-red-500/40' :
                            'bg-amber-950 text-amber-300 border border-amber-500/40'
                          }`}>
                            {route.recommendationBadge}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{route.via}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">Distance</div>
                        <div className="font-bold text-slate-200">{route.distanceKm} km</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">Est. Time</div>
                        <div className="font-bold text-slate-200">{route.durationFormatted}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase">Risk Index</div>
                        <div className={`font-bold ${
                          route.riskScore < 30 ? 'text-emerald-400' :
                          route.riskScore < 60 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {route.riskScore}/100
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Factor Progress Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                    <div>
                      <div className="flex justify-between text-slate-400 mb-1">
                        <span>Reliability</span>
                        <span className="font-mono text-slate-200">{route.reliabilityPct}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${route.reliabilityPct}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-1">
                        <span>Road Condition</span>
                        <span className="font-mono text-slate-200">{route.roadCondition}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${route.roadCondition}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-1">
                        <span>Landslide Hazard</span>
                        <span className="font-mono text-slate-200">{route.landslideRisk}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${route.landslideRisk > 50 ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${route.landslideRisk}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-1">
                        <span>Flood Inundation</span>
                        <span className="font-mono text-slate-200">{route.floodRisk}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${route.floodRisk > 50 ? 'bg-red-500' : 'bg-cyan-500'}`} style={{ width: `${route.floodRisk}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Comparison Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
            <h3 className="font-bold text-sm text-slate-200 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" /> Complete Corridor Comparison Matrix
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[10px] text-slate-400 uppercase bg-slate-950/60 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-2 px-3">Corridor</th>
                    <th className="py-2 px-3">Distance</th>
                    <th className="py-2 px-3">ETA</th>
                    <th className="py-2 px-3">Risk</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Medical Centers</th>
                    <th className="py-2 px-3">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {currentPair.routes.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold font-sans text-slate-200">{r.name}</td>
                      <td className="py-2.5 px-3 text-slate-300">{r.distanceKm} km</td>
                      <td className="py-2.5 px-3 text-slate-300">{r.durationFormatted}</td>
                      <td className="py-2.5 px-3">
                        <span className={`font-bold ${
                          r.riskScore < 30 ? 'text-emerald-400' :
                          r.riskScore < 60 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {r.riskScore}/100
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-sans text-slate-300">{r.statusCategory}</td>
                      <td className="py-2.5 px-3 text-slate-300">{r.medicalFacilitiesCount} en route</td>
                      <td className="py-2.5 px-3 font-sans">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          r.recommendationBadge === 'Best Route' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
                          r.recommendationBadge === 'Avoid' ? 'bg-red-950 text-red-300 border border-red-500/30' :
                          'bg-amber-950 text-amber-300 border border-amber-500/30'
                        }`}>
                          {r.recommendationBadge}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: AI Route Recommendation Card */}
        <div className="space-y-4">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
            AI Recommendation Details
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Recommended Route</div>
                  <div className="text-sm font-bold text-white">{selectedOption.name}</div>
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold font-mono ${
                selectedOption.recommendationBadge === 'Best Route' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' :
                selectedOption.recommendationBadge === 'Avoid' ? 'bg-red-950 text-red-300 border border-red-500/40' :
                'bg-amber-950 text-amber-300 border border-amber-500/40'
              }`}>
                {selectedOption.recommendationBadge}
              </span>
            </div>

            {/* Metric Overview */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950/70 p-3 rounded-lg border border-slate-800 text-xs font-mono">
              <div>
                <div className="text-[10px] text-slate-400">Distance</div>
                <div className="text-base font-bold text-white">{selectedOption.distanceKm} km</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Estimated Duration</div>
                <div className="text-base font-bold text-white">{selectedOption.durationFormatted}</div>
              </div>
              <div className="mt-1">
                <div className="text-[10px] text-slate-400">Risk Score</div>
                <div className="text-sm font-bold text-emerald-400">{selectedOption.riskScore}/100 (Low Risk)</div>
              </div>
              <div className="mt-1">
                <div className="text-[10px] text-slate-400">Corridor Reliability</div>
                <div className="text-sm font-bold text-cyan-400">{selectedOption.reliabilityPct}%</div>
              </div>
            </div>

            {/* Why This Route */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-200">Why this route?</div>
              <div className="space-y-1.5">
                {selectedOption.whyPoints.map((point, pIdx) => (
                  <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Facilities Available */}
            <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
              <div className="text-slate-400 font-medium">Emergency Facilities En Route:</div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 bg-slate-800/60 p-2 rounded border border-slate-700/60">
                  <Hospital className="w-4 h-4 text-indigo-400" />
                  <div>
                    <div className="font-bold text-white font-mono">{selectedOption.medicalFacilitiesCount}</div>
                    <div className="text-[10px] text-slate-400">Trauma Centers</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-800/60 p-2 rounded border border-slate-700/60">
                  <Building2 className="w-4 h-4 text-purple-400" />
                  <div>
                    <div className="font-bold text-white font-mono">{selectedOption.reliefCampsEnRoute}</div>
                    <div className="text-[10px] text-slate-400">Staging Depots</div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate('routes')}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Open Corridor in Route Intelligence</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

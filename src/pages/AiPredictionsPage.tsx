import React, { useState, useEffect } from 'react';
import { HighwayRoute, MlUnifiedPredictionResult } from '../types/index.js';
import { api } from '../api/client.js';
import { MlRiskGaugeCard } from '../components/intelligence/MlRiskGaugeCard.js';
import { MlScenarioSimulator } from '../components/intelligence/MlScenarioSimulator.js';
import { MlModelMetricsPanel } from '../components/intelligence/MlModelMetricsPanel.js';
import { 
  BrainCircuit, 
  Sparkles, 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  Mountain, 
  Waves, 
  Car,
  TrendingUp,
  Info,
  RefreshCw,
  Sliders,
  Cpu,
  Layers,
  MapPin,
  Compass,
  ArrowRight
} from 'lucide-react';

export const AiPredictionsPage: React.FC = () => {
  const [corridorForecasts, setCorridorForecasts] = useState<{
    routeId: string;
    route: HighwayRoute;
    prediction: MlUnifiedPredictionResult;
  }[]>([]);
  const [selectedForecast, setSelectedForecast] = useState<{
    routeId: string;
    route: HighwayRoute;
    prediction: MlUnifiedPredictionResult;
  } | null>(null);
  
  const [activeView, setActiveView] = useState<'corridors' | 'simulator' | 'metrics'>('corridors');
  const [activeRiskFilter, setActiveRiskFilter] = useState<'all' | 'severe' | 'high' | 'moderate'>('all');
  const [simulatorPrediction, setSimulatorPrediction] = useState<MlUnifiedPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCorridorForecasts = async () => {
    setIsLoading(true);
    try {
      const data = await api.getMlCorridorForecasts();
      const list = data.forecasts || [];
      setCorridorForecasts(list);
      if (list.length > 0) {
        // default select highest risk corridor or first
        const highestRisk = [...list].sort((a, b) => 
          b.prediction.road_disruption_probability.probability_pct - 
          a.prediction.road_disruption_probability.probability_pct
        )[0];
        setSelectedForecast(highestRisk || list[0]);
      }
    } catch (err) {
      console.error('Error fetching ML corridor forecasts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCorridorForecasts();
  }, []);

  const activePrediction = activeView === 'simulator' 
    ? (simulatorPrediction || selectedForecast?.prediction)
    : selectedForecast?.prediction;

  const filteredCorridors = corridorForecasts.filter(f => {
    const prob = f.prediction.road_disruption_probability.probability_pct;
    if (activeRiskFilter === 'severe') return prob >= 75;
    if (activeRiskFilter === 'high') return prob >= 50 && prob < 75;
    if (activeRiskFilter === 'moderate') return prob >= 25 && prob < 50;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Required Prototype Demo Disclaimer Banner */}
      <div className="bg-indigo-950/70 border border-indigo-500/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-900/80 text-indigo-300 shrink-0">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 font-mono">
                DEMO / SIMULATED ML PREDICTIVE ENGINE
              </span>
              <span className="text-[10px] font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                Model: NER-GisML v1.4-Baseline
              </span>
            </div>
            <p className="text-xs text-indigo-200/90 mt-1">
              Multi-target ML predictions for Landslide Risk, Flood Inundation, Road Disruption, and Transit Delay trained on synthetic North East Indian geospatial datasets.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={fetchCorridorForecasts}
            className="px-3 py-1.5 rounded-lg bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Recalibrate Forecasts</span>
          </button>
        </div>
      </div>

      {/* Main View Mode Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveView('corridors')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeView === 'corridors'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>NER Corridors ML Intelligence ({corridorForecasts.length})</span>
          </button>

          <button
            onClick={() => setActiveView('simulator')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeView === 'simulator'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>What-If Environmental Sandbox</span>
          </button>

          <button
            onClick={() => setActiveView('metrics')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeView === 'metrics'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Model Validation & Dataset (1,500 Samples)</span>
          </button>
        </div>

        {activeView === 'corridors' && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Filter Risk:</span>
            <select
              value={activeRiskFilter}
              onChange={(e) => setActiveRiskFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Risk Levels</option>
              <option value="severe">Severe / Blocked (≥75%)</option>
              <option value="high">High Disruption (50-74%)</option>
              <option value="moderate">Moderate Caution (25-49%)</option>
            </select>
          </div>
        )}
      </div>

      {/* VIEW 1: CORRIDORS FORECAST MATRIX */}
      {activeView === 'corridors' && (
        <div className="space-y-4">
          {/* Corridor Selection Carousel / Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {filteredCorridors.map((item) => {
              const isSelected = selectedForecast?.routeId === item.routeId;
              const prob = item.prediction.road_disruption_probability.probability_pct;
              const cat = item.prediction.road_disruption_probability.category;
              
              let badgeColor = 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
              if (cat === 'BLOCKED') badgeColor = 'bg-red-950 text-red-300 border-red-500/40';
              else if (cat === 'CRITICAL_HAZARD') badgeColor = 'bg-orange-950 text-orange-300 border-orange-500/40';
              else if (cat === 'DELAY_LIKELY') badgeColor = 'bg-amber-950 text-amber-300 border-amber-500/40';

              return (
                <button
                  key={item.routeId}
                  onClick={() => setSelectedForecast(item)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-850 border-indigo-500/70 shadow-lg shadow-indigo-950/50'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-bold font-mono text-xs text-slate-100">{item.route.corridorCode}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border font-mono ${badgeColor}`}>
                      {prob}%
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-300 truncate">
                    {item.route.name.split('(')[0]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 truncate">
                    {item.route.state}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Corridor Overview Banner */}
          {selectedForecast && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-lg">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-950 border border-indigo-500/30">
                    ACTIVE FORECAST TARGET
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-slate-800 text-slate-200">
                    {selectedForecast.route.terrainType}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-1">
                  {selectedForecast.route.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedForecast.route.originCity} → {selectedForecast.route.destinationCity} ({selectedForecast.route.distanceKm} km) • {selectedForecast.route.state}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 block">Overall Model Confidence</span>
                  <span className="text-lg font-bold font-mono text-emerald-400">
                    {selectedForecast.prediction.prediction_confidence_pct}%
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-800" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Delay Impact</span>
                  <span className="text-lg font-bold font-mono text-amber-400">
                    {selectedForecast.prediction.expected_delivery_delay.delay_formatted}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 4-Target Machine Learning Risk Cards Grid */}
          {activePrediction && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Target 1: Landslide Risk */}
              <MlRiskGaugeCard
                title="Landslide Vulnerability Risk"
                type="landslide"
                value={activePrediction.landslide_risk.risk_pct}
                numericValue={activePrediction.landslide_risk.risk_pct}
                category={activePrediction.landslide_risk.category}
                confidence={activePrediction.landslide_risk.confidence_pct}
                primaryTrigger={activePrediction.landslide_risk.primary_trigger}
                contributingFactors={activePrediction.main_contributing_factors.filter(f => 
                  f.factor.toLowerCase().includes('rain') || 
                  f.factor.toLowerCase().includes('slope') || 
                  f.factor.toLowerCase().includes('soil') ||
                  f.factor.toLowerCase().includes('seismic')
                )}
                recommendedAction={
                  activePrediction.landslide_risk.category === 'SEVERE'
                    ? 'Halt hillside convoy movements. Alert Border Roads Organisation for slope stabilization.'
                    : activePrediction.landslide_risk.category === 'HIGH'
                    ? 'Caution: Single lane mountain transit only. Spotters deployed along slip planes.'
                    : 'Nominal slope stability. Standard rockfall monitors active.'
                }
              />

              {/* Target 2: Flood Disruption Risk */}
              <MlRiskGaugeCard
                title="Flood Inundation & River Surge"
                type="flood"
                value={activePrediction.flood_disruption_risk.risk_pct}
                numericValue={activePrediction.flood_disruption_risk.risk_pct}
                category={activePrediction.flood_disruption_risk.category}
                confidence={activePrediction.flood_disruption_risk.confidence_pct}
                primaryTrigger={activePrediction.flood_disruption_risk.primary_trigger}
                contributingFactors={activePrediction.main_contributing_factors.filter(f => 
                  f.factor.toLowerCase().includes('river') || 
                  f.factor.toLowerCase().includes('drainage') || 
                  f.factor.toLowerCase().includes('rain')
                )}
                recommendedAction={
                  activePrediction.flood_disruption_risk.category === 'SEVERE'
                    ? 'Bridge culvert overflow imminent. Divert heavy carriers to higher bypass corridor.'
                    : activePrediction.flood_disruption_risk.category === 'HIGH'
                    ? 'Water logging on road shoulders. Restrict high-speed logistics transit.'
                    : 'Normal drainage basin flow. No submerged causeways reported.'
                }
              />

              {/* Target 3: Road Disruption Probability */}
              <MlRiskGaugeCard
                title="Road Disruption Probability"
                type="disruption"
                value={activePrediction.road_disruption_probability.probability_pct}
                numericValue={activePrediction.road_disruption_probability.probability_pct}
                category={activePrediction.road_disruption_probability.category}
                confidence={activePrediction.road_disruption_probability.confidence_pct}
                primaryTrigger={activePrediction.primary_contributing_factor}
                contributingFactors={activePrediction.main_contributing_factors}
                recommendedAction={activePrediction.recommended_action}
              />

              {/* Target 4: Expected Delivery Delay */}
              <MlRiskGaugeCard
                title="Expected Delivery Delay"
                type="delay"
                value={activePrediction.expected_delivery_delay.delay_formatted}
                numericValue={Math.min(100, (activePrediction.expected_delivery_delay.delay_mins / 300) * 100)}
                category={activePrediction.expected_delivery_delay.delay_category}
                confidence={activePrediction.prediction_confidence_pct}
                primaryTrigger={`Estimated +${activePrediction.expected_delivery_delay.delay_mins} min total delay`}
                contributingFactors={activePrediction.main_contributing_factors.slice(0, 2)}
                recommendedAction={
                  activePrediction.expected_delivery_delay.delay_category === 'SEVERE'
                    ? 'Schedule urgent cold-chain re-icing and reroute critical medical supply vehicles.'
                    : activePrediction.expected_delivery_delay.delay_category === 'MODERATE'
                    ? 'Notify receiving district hospitals of updated arrival window (+1-3 hrs).'
                    : 'On-time delivery expected. Maintain regular 15-minute dispatch pings.'
                }
              />
            </div>
          )}

          {/* Holistic Tactical Action Protocol */}
          {activePrediction && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  <h4 className="text-sm font-bold text-white">
                    Unified Logistics Command Action Protocol
                  </h4>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30 font-bold">
                  AUTONOMOUS MITIGATION RECOMMENDATION
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-200 leading-relaxed flex items-start gap-3">
                <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-500/40 text-indigo-300 shrink-0 mt-0.5">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="font-bold text-sm text-indigo-300">
                    Tactical Directive for {activePrediction.corridor_code} ({activePrediction.corridor_name})
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {activePrediction.recommended_action}
                  </p>
                  <div className="flex items-center gap-4 pt-2 text-[11px] text-slate-400 font-mono">
                    <span>Landslide: <strong className="text-slate-200">{activePrediction.landslide_risk.risk_pct}% ({activePrediction.landslide_risk.category})</strong></span>
                    <span>Flood: <strong className="text-slate-200">{activePrediction.flood_disruption_risk.risk_pct}% ({activePrediction.flood_disruption_risk.category})</strong></span>
                    <span>Delay: <strong className="text-amber-400">{activePrediction.expected_delivery_delay.delay_formatted}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: INTERACTIVE WHAT-IF SIMULATOR */}
      {activeView === 'simulator' && (
        <div className="space-y-4">
          <MlScenarioSimulator
            onPredictionChange={(newPred) => setSimulatorPrediction(newPred)}
          />

          {activePrediction && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Live ML Inference Results (Sandbox Simulation)
                </h4>
                <span className="text-[10px] font-mono text-slate-400">
                  Calculated at: {new Date().toLocaleTimeString()}
                </span>
              </div>

              {/* 4-Target Machine Learning Risk Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MlRiskGaugeCard
                  title="Simulated Landslide Risk"
                  type="landslide"
                  value={activePrediction.landslide_risk.risk_pct}
                  numericValue={activePrediction.landslide_risk.risk_pct}
                  category={activePrediction.landslide_risk.category}
                  confidence={activePrediction.landslide_risk.confidence_pct}
                  primaryTrigger={activePrediction.landslide_risk.primary_trigger}
                  contributingFactors={activePrediction.main_contributing_factors}
                  recommendedAction={activePrediction.recommended_action}
                />

                <MlRiskGaugeCard
                  title="Simulated Flood Risk"
                  type="flood"
                  value={activePrediction.flood_disruption_risk.risk_pct}
                  numericValue={activePrediction.flood_disruption_risk.risk_pct}
                  category={activePrediction.flood_disruption_risk.category}
                  confidence={activePrediction.flood_disruption_risk.confidence_pct}
                  primaryTrigger={activePrediction.flood_disruption_risk.primary_trigger}
                  contributingFactors={activePrediction.main_contributing_factors}
                  recommendedAction={activePrediction.recommended_action}
                />

                <MlRiskGaugeCard
                  title="Road Disruption Probability"
                  type="disruption"
                  value={activePrediction.road_disruption_probability.probability_pct}
                  numericValue={activePrediction.road_disruption_probability.probability_pct}
                  category={activePrediction.road_disruption_probability.category}
                  confidence={activePrediction.road_disruption_probability.confidence_pct}
                  primaryTrigger={activePrediction.primary_contributing_factor}
                  contributingFactors={activePrediction.main_contributing_factors}
                  recommendedAction={activePrediction.recommended_action}
                />

                <MlRiskGaugeCard
                  title="Expected Delivery Delay"
                  type="delay"
                  value={activePrediction.expected_delivery_delay.delay_formatted}
                  numericValue={Math.min(100, (activePrediction.expected_delivery_delay.delay_mins / 300) * 100)}
                  category={activePrediction.expected_delivery_delay.delay_category}
                  confidence={activePrediction.prediction_confidence_pct}
                  primaryTrigger={`Estimated +${activePrediction.expected_delivery_delay.delay_mins} min delay`}
                  contributingFactors={activePrediction.main_contributing_factors}
                  recommendedAction={activePrediction.recommended_action}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: MODEL METRICS & DATASET INSPECTION */}
      {activeView === 'metrics' && (
        <MlModelMetricsPanel />
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { HighwayRoute, AiRouteRecommendation, PriorityLevel } from '../types/index.js';
import { api } from '../api/client.js';
import { RouteHealthGauge } from '../components/intelligence/RouteHealthGauge.js';
import { AiAlternativeCard } from '../components/intelligence/AiAlternativeCard.js';
import { RouteStatusBadge } from '../components/common/Badge.js';
import { 
  Route as RouteIcon, 
  BrainCircuit, 
  Sliders, 
  Sparkles, 
  RefreshCw, 
  ShieldCheck, 
  AlertTriangle,
  ArrowRight,
  Zap,
  Info
} from 'lucide-react';

interface RouteIntelligencePageProps {
  initialRoute?: HighwayRoute | null;
}

export const RouteIntelligencePage: React.FC<RouteIntelligencePageProps> = ({ initialRoute }) => {
  const [routes, setRoutes] = useState<HighwayRoute[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<HighwayRoute | null>(initialRoute || null);
  const [priorityLevel, setPriorityLevel] = useState<PriorityLevel>('CRITICAL');
  const [recommendation, setRecommendation] = useState<AiRouteRecommendation | null>(null);
  const [isLoadingRec, setIsLoadingRec] = useState<boolean>(false);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Interactive Factor Simulation state
  const [simFactors, setSimFactors] = useState<{
    landslideRisk: number;
    rainfallRisk: number;
    floodRisk: number;
    roadCondition: number;
    traffic: number;
  }>({
    landslideRisk: 50,
    rainfallRisk: 50,
    floodRisk: 50,
    roadCondition: 70,
    traffic: 30
  });

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const data = await api.getRoutes();
        setRoutes(data);
        if (!selectedRoute && data.length > 0) {
          setSelectedRoute(data[0]);
        }
      } catch (err) {
        console.error('Failed to load routes:', err);
      }
    };
    fetchRoutes();
  }, []);

  useEffect(() => {
    if (selectedRoute) {
      setSimFactors({
        landslideRisk: selectedRoute.factors.landslideRisk,
        rainfallRisk: selectedRoute.factors.rainfallRisk,
        floodRisk: selectedRoute.factors.floodRisk,
        roadCondition: selectedRoute.factors.roadCondition,
        traffic: selectedRoute.factors.traffic
      });
      fetchRecommendation(selectedRoute.id, priorityLevel);
    }
  }, [selectedRoute, priorityLevel]);

  const fetchRecommendation = async (routeId: string, priority: PriorityLevel) => {
    setIsLoadingRec(true);
    try {
      const res = await api.getRouteRecommendation(routeId, priority);
      if (res && res.recommendation) {
        setRecommendation(res.recommendation);
      }
    } catch (err) {
      console.error('AI Recommendation fetch error:', err);
    } finally {
      setIsLoadingRec(false);
    }
  };

  const handleSimulateFactorChange = async (key: string, value: number) => {
    const updated = { ...simFactors, [key]: value };
    setSimFactors(updated);

    if (selectedRoute) {
      setIsRecalculating(true);
      try {
        const res = await api.recalculateRouteHealth(selectedRoute.id, updated);
        setSelectedRoute(prev => prev ? { ...prev, healthScore: res.healthScore, factors: res.factors } : null);
        // Refresh recommendation
        fetchRecommendation(selectedRoute.id, priorityLevel);
      } catch (err) {
        console.error('Error recalculating health score:', err);
      } finally {
        setIsRecalculating(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Route Health Scoring & Explainable AI Optimization
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluate composite 0-100 health metrics, simulate climate impacts, and generate risk-penalized alternative corridors.
          </p>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Supply Priority:</span>
          <select
            value={priorityLevel}
            onChange={(e) => setPriorityLevel(e.target.value as PriorityLevel)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-semibold focus:border-indigo-500 focus:outline-none"
          >
            <option value="CRITICAL">CRITICAL (Oxygen, Blood, Medicines)</option>
            <option value="HIGH">HIGH (Food, Drinking Water, Shelters)</option>
            <option value="NORMAL">NORMAL (Construction & Commercial)</option>
          </select>
        </div>
      </div>

      {/* Corridor Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {routes.map((r) => {
          const isSelected = selectedRoute?.id === r.id;
          return (
            <button
              key={r.id}
              onClick={() => setSelectedRoute(r)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold shrink-0 border transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-indigo-950 border-indigo-500/80 text-indigo-200 shadow-md shadow-indigo-950'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <span className="font-bold">{r.corridorCode}</span>
              <span className="text-[10px] text-slate-400">({r.originCity} &rarr; {r.destinationCity})</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${
                r.healthScore >= 75 ? 'bg-emerald-950 text-emerald-300' :
                r.healthScore >= 50 ? 'bg-amber-950 text-amber-300' :
                'bg-red-950 text-red-300'
              }`}>
                {r.healthScore}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Health Score breakdown & AI Alternative Recommendation */}
      {selectedRoute && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 6 Cols: Health Score Gauge + Interactive Factor Simulation */}
          <div className="lg:col-span-6 space-y-4">
            <RouteHealthGauge
              score={selectedRoute.healthScore}
              factors={selectedRoute.factors}
              routeName={selectedRoute.name}
              corridorCode={selectedRoute.corridorCode}
              size="lg"
            />

            {/* Interactive What-If Risk Simulation Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                  What-If Environmental Risk Simulator
                </h4>
                <span className="text-[10px] text-slate-400 font-mono">
                  {isRecalculating ? 'Recalculating...' : 'Dynamic Scoring'}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* Landslide Slider */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>Simulated Landslide Hazard:</span>
                    <span className="font-mono font-bold text-red-400">{simFactors.landslideRisk}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={simFactors.landslideRisk}
                    onChange={(e) => handleSimulateFactorChange('landslideRisk', Number(e.target.value))}
                    className="w-full accent-red-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Rainfall Slider */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>Simulated Rainfall Precipitation:</span>
                    <span className="font-mono font-bold text-cyan-400">{simFactors.rainfallRisk}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={simFactors.rainfallRisk}
                    onChange={(e) => handleSimulateFactorChange('rainfallRisk', Number(e.target.value))}
                    className="w-full accent-cyan-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Flood Slider */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>Simulated Flood Inundation:</span>
                    <span className="font-mono font-bold text-amber-400">{simFactors.floodRisk}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={simFactors.floodRisk}
                    onChange={(e) => handleSimulateFactorChange('floodRisk', Number(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Roadbed Condition */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>Physical Roadbed Quality:</span>
                    <span className="font-mono font-bold text-emerald-400">{simFactors.roadCondition}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={simFactors.roadCondition}
                    onChange={(e) => handleSimulateFactorChange('roadCondition', Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right 6 Cols: AI Route Recommendation & XAI Details */}
          <div className="lg:col-span-6 space-y-4">
            {isLoadingRec ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
                <Sparkles className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-2" />
                <p className="text-xs font-semibold">Generating Explainable Multi-Criteria Route Optimization...</p>
              </div>
            ) : recommendation ? (
              <AiAlternativeCard
                recommendation={recommendation}
                priorityLevel={priorityLevel}
                onApplyRoute={(routeId) => {
                  const target = routes.find(r => r.id === routeId);
                  if (target) setSelectedRoute(target);
                }}
              />
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
                No alternative recommendation needed. Current corridor operates within optimal safety tolerances.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

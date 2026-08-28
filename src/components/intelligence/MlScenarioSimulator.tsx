import React, { useState } from 'react';
import { MlPredictionInput, MlUnifiedPredictionResult } from '../../types/index.js';
import { api } from '../../api/client.js';
import { 
  Sliders, 
  CloudRain, 
  Mountain, 
  Waves, 
  Compass, 
  Activity, 
  RotateCcw, 
  Play,
  Sparkles,
  Zap,
  ShieldAlert,
  Droplets,
  Gauge
} from 'lucide-react';

interface MlScenarioSimulatorProps {
  onPredictionChange: (pred: MlUnifiedPredictionResult) => void;
}

export const MlScenarioSimulator: React.FC<MlScenarioSimulatorProps> = ({ onPredictionChange }) => {
  const [params, setParams] = useState<MlPredictionInput>({
    rainfall_24h_mm: 145.0,
    soil_saturation_idx: 0.78,
    slope_angle_deg: 42.0,
    river_level_m: 3.8,
    hist_landslide_freq: 5,
    road_elevation_m: 1350,
    drainage_capacity_pct: 45.0,
    road_degradation_pct: 55.0,
    traffic_density_vph: 620,
    road_width_m: 7.0,
    seismic_index: 1.4,
    terrain_type: 'Mountainous Hills',
    corridor_code: 'NH-10',
    corridor_name: 'Siliguri - Gangtok Lifeline (Interactive ML Sandbox)',
    state: 'Sikkim'
  });

  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [activeScenario, setActiveScenario] = useState<string>('custom');

  const handleRunInference = async (customOverrides?: Partial<MlPredictionInput>) => {
    setIsSimulating(true);
    try {
      const payload = { ...params, ...(customOverrides || {}) };
      const result = await api.predictMl(payload);
      onPredictionChange(result);
    } catch (err) {
      console.error('Error running ML sandbox inference:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  const applyPreset = async (presetKey: string) => {
    setActiveScenario(presetKey);
    let newParams: MlPredictionInput;

    switch (presetKey) {
      case 'cloudburst':
        newParams = {
          rainfall_24h_mm: 275.0,
          soil_saturation_idx: 0.95,
          slope_angle_deg: 52.0,
          river_level_m: 6.2,
          hist_landslide_freq: 8,
          road_elevation_m: 1720,
          drainage_capacity_pct: 20.0,
          road_degradation_pct: 75.0,
          traffic_density_vph: 450,
          road_width_m: 6.5,
          seismic_index: 1.2,
          terrain_type: 'Mountainous Hills',
          corridor_code: 'NH-06',
          corridor_name: 'Cherrapunji - Shillong Cloudburst Corridor',
          state: 'Meghalaya'
        };
        break;
      case 'brahmaputra_flood':
        newParams = {
          rainfall_24h_mm: 190.0,
          soil_saturation_idx: 0.88,
          slope_angle_deg: 8.0,
          river_level_m: 7.9,
          hist_landslide_freq: 1,
          road_elevation_m: 72,
          drainage_capacity_pct: 25.0,
          road_degradation_pct: 65.0,
          traffic_density_vph: 920,
          road_width_m: 10.5,
          seismic_index: 0.1,
          terrain_type: 'River Valley Basin',
          corridor_code: 'NH-37',
          corridor_name: 'Kaziranga Southern Bypass River Inundation',
          state: 'Assam'
        };
        break;
      case 'seismic_slip':
        newParams = {
          rainfall_24h_mm: 75.0,
          soil_saturation_idx: 0.60,
          slope_angle_deg: 58.0,
          river_level_m: 1.2,
          hist_landslide_freq: 9,
          road_elevation_m: 1880,
          drainage_capacity_pct: 60.0,
          road_degradation_pct: 40.0,
          traffic_density_vph: 380,
          road_width_m: 5.5,
          seismic_index: 3.9,
          terrain_type: 'Mountainous Hills',
          corridor_code: 'NH-29',
          corridor_name: 'Kohima - Maram Fault Line Tremor Corridor',
          state: 'Nagaland'
        };
        break;
      case 'nominal':
      default:
        newParams = {
          rainfall_24h_mm: 15.0,
          soil_saturation_idx: 0.25,
          slope_angle_deg: 18.0,
          river_level_m: 0.9,
          hist_landslide_freq: 2,
          road_elevation_m: 550,
          drainage_capacity_pct: 88.0,
          road_degradation_pct: 18.0,
          traffic_density_vph: 410,
          road_width_m: 7.5,
          seismic_index: 0.1,
          terrain_type: 'Plateau Pass',
          corridor_code: 'NH-27',
          corridor_name: 'Guwahati - Dibrugarh Trunk Highway',
          state: 'Assam'
        };
        break;
    }

    setParams(newParams);
    await handleRunInference(newParams);
  };

  const updateParam = (key: keyof MlPredictionInput, value: any) => {
    setActiveScenario('custom');
    setParams(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
      {/* Header & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-500/30 text-indigo-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Interactive Environmental ML What-If Simulator</h3>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                REAL-TIME INFERENCE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Tune terrain & weather variables to observe ML model risk classification, confidence shifts, and action adjustments.
            </p>
          </div>
        </div>

        <button
          onClick={() => handleRunInference()}
          disabled={isSimulating}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-950/50 transition-all shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Play className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
          <span>{isSimulating ? 'Computing Inference...' : 'Run Neural Inference'}</span>
        </button>
      </div>

      {/* Preset Scenario Selector Buttons */}
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
          Load Geospatial Hazard Presets (NER Historical Profiles)
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => applyPreset('cloudburst')}
            className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
              activeScenario === 'cloudburst'
                ? 'bg-red-950/60 border-red-500/60 text-red-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold mb-0.5">
              <CloudRain className="w-3.5 h-3.5 text-red-400" />
              <span>Extreme Cloudburst</span>
            </div>
            <span className="text-[10px] text-slate-400 block">275mm Rain • 52° Slope</span>
          </button>

          <button
            onClick={() => applyPreset('brahmaputra_flood')}
            className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
              activeScenario === 'brahmaputra_flood'
                ? 'bg-cyan-950/60 border-cyan-500/60 text-cyan-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold mb-0.5">
              <Waves className="w-3.5 h-3.5 text-cyan-400" />
              <span>Brahmaputra Surge</span>
            </div>
            <span className="text-[10px] text-slate-400 block">+7.9m River • Valley Basin</span>
          </button>

          <button
            onClick={() => applyPreset('seismic_slip')}
            className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
              activeScenario === 'seismic_slip'
                ? 'bg-amber-950/60 border-amber-500/60 text-amber-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold mb-0.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              <span>Seismic Incline Slip</span>
            </div>
            <span className="text-[10px] text-slate-400 block">Mag 3.9 • 58° Slope</span>
          </button>

          <button
            onClick={() => applyPreset('nominal')}
            className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
              activeScenario === 'nominal'
                ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold mb-0.5">
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              <span>Nominal Baseline</span>
            </div>
            <span className="text-[10px] text-slate-400 block">15mm Rain • Clear Highway</span>
          </button>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        {/* 1. 24h Rainfall */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
              24h Rainfall
            </span>
            <span className="font-mono font-bold text-cyan-400">{params.rainfall_24h_mm} mm</span>
          </div>
          <input
            type="range"
            min="0"
            max="320"
            step="5"
            value={params.rainfall_24h_mm}
            onChange={(e) => updateParam('rainfall_24h_mm', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>0mm</span>
            <span>150mm</span>
            <span>320mm</span>
          </div>
        </div>

        {/* 2. Slope Angle */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <Mountain className="w-3.5 h-3.5 text-amber-400" />
              Terrain Slope Angle
            </span>
            <span className="font-mono font-bold text-amber-400">{params.slope_angle_deg}°</span>
          </div>
          <input
            type="range"
            min="5"
            max="65"
            step="1"
            value={params.slope_angle_deg}
            onChange={(e) => updateParam('slope_angle_deg', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>5° (Flat)</span>
            <span>35° (Hilly)</span>
            <span>65° (Cliff)</span>
          </div>
        </div>

        {/* 3. Soil Saturation */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-blue-400" />
              Soil Saturation
            </span>
            <span className="font-mono font-bold text-blue-400">{Math.round(params.soil_saturation_idx * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={params.soil_saturation_idx}
            onChange={(e) => updateParam('soil_saturation_idx', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>0% (Dry)</span>
            <span>50%</span>
            <span>100% (Saturated)</span>
          </div>
        </div>

        {/* 4. River Level */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <Waves className="w-3.5 h-3.5 text-indigo-400" />
              River Surge Datum
            </span>
            <span className="font-mono font-bold text-indigo-400">+{params.river_level_m}m</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.2"
            value={params.river_level_m}
            onChange={(e) => updateParam('river_level_m', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>0m (Normal)</span>
            <span>5m (Danger)</span>
            <span>10m (Extreme)</span>
          </div>
        </div>

        {/* 5. Drainage Capacity */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              Drainage Capacity
            </span>
            <span className="font-mono font-bold text-emerald-400">{params.drainage_capacity_pct}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={params.drainage_capacity_pct}
            onChange={(e) => updateParam('drainage_capacity_pct', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>10% (Blocked)</span>
            <span>55%</span>
            <span>100% (Clean)</span>
          </div>
        </div>

        {/* 6. Road Degradation */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />
              Road Damage Index
            </span>
            <span className="font-mono font-bold text-orange-400">{params.road_degradation_pct}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={params.road_degradation_pct}
            onChange={(e) => updateParam('road_degradation_pct', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>0% (Paved)</span>
            <span>50%</span>
            <span>100% (Broken)</span>
          </div>
        </div>

        {/* 7. Traffic Density */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              Traffic Volume
            </span>
            <span className="font-mono font-bold text-purple-400">{params.traffic_density_vph} vph</span>
          </div>
          <input
            type="range"
            min="50"
            max="1800"
            step="50"
            value={params.traffic_density_vph}
            onChange={(e) => updateParam('traffic_density_vph', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>50 vph</span>
            <span>900 vph</span>
            <span>1800 vph</span>
          </div>
        </div>

        {/* 8. Seismic Trigger */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-rose-400" />
              Seismic Vibration
            </span>
            <span className="font-mono font-bold text-rose-400">Idx {params.seismic_index}</span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={params.seismic_index}
            onChange={(e) => updateParam('seismic_index', Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
          />
          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
            <span>0.0 (Quiescent)</span>
            <span>2.5</span>
            <span>5.0 (Tremor)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

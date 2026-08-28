import React, { useState } from 'react';
import { 
  CloudSun, 
  CloudRain, 
  CloudLightning, 
  Droplets, 
  Wind, 
  Eye, 
  AlertTriangle, 
  Flame, 
  MapPin, 
  Activity,
  Calendar,
  Gauge
} from 'lucide-react';
import { REGIONAL_WEATHER_DATA, RegionalWeatherCity } from '../data/infrastructureData.js';

export const WeatherMonitorPage: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<RegionalWeatherCity>(REGIONAL_WEATHER_DATA[0]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
              <CloudRain className="w-3.5 h-3.5" /> IMD METEOROLOGICAL RADAR
            </span>
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
              8 NER STATES LIVE
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Weather Monitor & Precipitation Radar
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monsoon precipitation intensity, flash flood warnings, slope water saturation, and high-altitude visibility.
          </p>
        </div>

        {/* State / City Selector */}
        <div className="flex flex-wrap gap-1 bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
          {REGIONAL_WEATHER_DATA.map((c) => (
            <button
              key={c.city}
              onClick={() => setSelectedCity(c)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedCity.city === c.city
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {c.city}
            </button>
          ))}
        </div>
      </div>

      {/* Main Meteorological Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Primary City Weather Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-semibold">
                <MapPin className="w-3.5 h-3.5" /> {selectedCity.state}
              </div>
              <h3 className="text-xl font-bold text-white">{selectedCity.city}</h3>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold text-white font-mono">{selectedCity.temperatureC}°C</span>
              <div className="text-xs text-slate-400 font-medium">{selectedCity.condition}</div>
            </div>
          </div>

          {/* Meteorological Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" /> Humidity
              </div>
              <div className="text-base font-bold font-mono text-white">{selectedCity.humidityPct}%</div>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Wind className="w-3.5 h-3.5 text-emerald-400" /> Wind Velocity
              </div>
              <div className="text-base font-bold font-mono text-white">{selectedCity.windSpeedKmh} km/h</div>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Eye className="w-3.5 h-3.5 text-indigo-400" /> Visibility
              </div>
              <div className="text-base font-bold font-mono text-white">{selectedCity.visibilityKm} km</div>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400">
                <CloudRain className="w-3.5 h-3.5 text-amber-400" /> 24h Rainfall
              </div>
              <div className="text-base font-bold font-mono text-white">{selectedCity.rainfall24hMm} mm</div>
            </div>
          </div>

          {/* 4-Day Forecast Strip */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> 4-Day Operational Forecast
            </div>
            <div className="grid grid-cols-4 gap-2">
              {selectedCity.forecastDays.map((fc, idx) => (
                <div key={idx} className="bg-slate-950/80 p-2 rounded-lg border border-slate-800/80 text-center text-xs">
                  <div className="text-slate-400 font-bold">{fc.day}</div>
                  <div className="text-[10px] text-slate-500">{fc.date}</div>
                  <div className="text-sm font-extrabold text-white font-mono my-1">
                    {fc.tempHigh}° <span className="text-[10px] text-slate-400 font-normal">/{fc.tempLow}°</span>
                  </div>
                  <div className="text-[10px] text-cyan-400 font-mono font-bold">
                    {fc.precipitationChance}% rain
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle & Right: Regional Risk Matrix across all 8 NE States */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" /> 8-State Meteorological Hazard Matrix
            </h3>
            <span className="text-xs text-slate-400">Updated every 15 mins via IMD API</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {REGIONAL_WEATHER_DATA.map((c) => {
              const isHeavy = c.rainfall24hMm > 75;
              const isModerate = c.rainfall24hMm > 35;

              return (
                <div
                  key={c.city}
                  onClick={() => setSelectedCity(c)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    selectedCity.city === c.city
                      ? 'bg-slate-900 border-cyan-500 ring-2 ring-cyan-500/20'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-2">
                    <div>
                      <div className="text-xs font-bold text-white">{c.city}</div>
                      <div className="text-[10px] text-slate-400">{c.state}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-bold text-white">{c.temperatureC}°C</div>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                        isHeavy ? 'bg-red-950 text-red-300 border border-red-500/30' :
                        isModerate ? 'bg-amber-950 text-amber-300 border border-amber-500/30' :
                        'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {isHeavy ? 'Heavy Rainfall' : isModerate ? 'Moderate Rain' : 'Normal'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 text-[11px] text-slate-400 font-mono">
                    <div>Rain: <span className="text-slate-200">{c.rainfall24hMm}mm</span></div>
                    <div>Humidity: <span className="text-slate-200">{c.humidityPct}%</span></div>
                    <div>Wind: <span className="text-slate-200">{c.windSpeedKmh}kph</span></div>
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

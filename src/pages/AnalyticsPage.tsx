import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { api } from '../api/client.js';
import { HighwayRoute, FieldIncidentReport } from '../types/index.js';
import { BarChart3, TrendingUp, CloudRain, AlertTriangle, Activity } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [routes, setRoutes] = useState<HighwayRoute[]>([]);
  const [incidents, setIncidents] = useState<FieldIncidentReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rData, iData] = await Promise.all([
          api.getRoutes(),
          api.getIncidents()
        ]);
        setRoutes(rData);
        setIncidents(iData);
      } catch (err) {
        console.error('Analytics load error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Prepare chart datasets
  const routeHealthData = routes.map(r => ({
    name: r.corridorCode,
    fullName: r.name,
    healthScore: r.healthScore,
    landslideRisk: r.factors.landslideRisk,
    rainfallRisk: r.factors.rainfallRisk,
    floodRisk: r.factors.floodRisk
  }));

  // Incident types distribution
  const incidentCounts: Record<string, number> = {};
  incidents.forEach(inc => {
    incidentCounts[inc.incidentType] = (incidentCounts[inc.incidentType] || 0) + 1;
  });
  const pieData = Object.entries(incidentCounts).map(([name, value]) => ({ name, value }));

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#06b6d4', '#8b5cf6', '#3b82f6'];

  // Simulated 7-day rainfall vs transit delay trend
  const trendData = [
    { day: 'Mon', rainfallMm: 85, avgDelayMins: 45, clearanceHours: 3.2 },
    { day: 'Tue', rainfallMm: 120, avgDelayMins: 90, clearanceHours: 5.5 },
    { day: 'Wed', rainfallMm: 165, avgDelayMins: 180, clearanceHours: 8.0 },
    { day: 'Thu', rainfallMm: 195, avgDelayMins: 240, clearanceHours: 11.2 },
    { day: 'Fri', rainfallMm: 140, avgDelayMins: 135, clearanceHours: 6.8 },
    { day: 'Sat', rainfallMm: 95, avgDelayMins: 60, clearanceHours: 4.1 },
    { day: 'Sun', rainfallMm: 70, avgDelayMins: 30, clearanceHours: 2.5 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">
            NER Logistics Intelligence & Hazard Analytics
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Multi-year terrain vulnerability indices, rainfall precipitation vs. transit delay correlations, and corridor resilience matrices.
        </p>
      </div>

      {/* Top 2 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Route Health & Landslide Risk Comparison */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Corridor Health Score vs. Landslide Risk (%)
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">0-100 Scale</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={routeHealthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="healthScore" name="Health Score" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="landslideRisk" name="Landslide Risk %" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7-Day Monsoon Rainfall vs. Transit Delays */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-cyan-400" />
              Precipitation (mm) vs. Transit Delays (Mins)
            </h3>
            <span className="text-[10px] text-cyan-400 font-mono">Monsoon Trend</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="rainfallMm" name="Rainfall (mm)" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.2} />
                <Area type="monotone" dataKey="avgDelayMins" name="Avg Delay (mins)" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom 2 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incident Type Classification Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Hazard & Incident Category Distribution
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Field Reports</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Corridor Vulnerability Summary Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Lifeline Corridor Resilience Indices
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Ranked</span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
            {routes.map((r, idx) => (
              <div
                key={r.id}
                className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-slate-300"
              >
                <div>
                  <div className="font-bold text-slate-100 flex items-center gap-1.5">
                    <span className="font-mono text-emerald-400">{r.corridorCode}</span>
                    <span className="text-slate-400 font-normal">({r.originCity} &rarr; {r.destinationCity})</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Terrain: {r.terrainType} • {r.distanceKm} km
                  </div>
                </div>

                <div className="text-right">
                  <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded ${
                    r.healthScore >= 75 ? 'bg-emerald-950 text-emerald-300' :
                    r.healthScore >= 50 ? 'bg-amber-950 text-amber-300' :
                    'bg-red-950 text-red-300'
                  }`}>
                    {r.healthScore}/100
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

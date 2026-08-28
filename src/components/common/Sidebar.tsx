import React from 'react';
import { 
  LayoutDashboard, 
  Map, 
  Route, 
  Truck, 
  AlertOctagon, 
  PackageCheck, 
  BrainCircuit, 
  Bell, 
  ShieldAlert, 
  BarChart3, 
  FileText, 
  Settings,
  Sparkles,
  Database,
  Layers,
  GitCompare,
  Compass,
  Building2,
  CloudSun,
  Flame,
  FileSpreadsheet,
  Users,
  ShieldCheck,
  Hospital,
  AlertTriangle
} from 'lucide-react';
import { useAlerts } from '../../context/AlertContext.js';
import { useDisaster } from '../../context/DisasterContext.js';
import { useAuth } from '../../context/AuthContext.js';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

interface NavSection {
  title?: string;
  items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    live?: boolean;
    aiBadge?: boolean;
    count?: number;
    urgent?: boolean;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  const { unreadCriticalCount } = useAlerts();
  const { isDisasterMode } = useDisaster();
  const { currentUser } = useAuth();

  const sections: NavSection[] = [
    {
      items: [
        { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard }
      ]
    },
    {
      title: 'ROUTES & MAP',
      items: [
        { id: 'map', label: 'Live GIS Map', icon: Map },
        { id: 'routes', label: 'Route Intelligence', icon: Route },
        { id: 'planner', label: 'Emergency Route Planner', icon: Compass },
        { id: 'comparison', label: 'Route Comparison', icon: GitCompare },
        { id: 'alternatives', label: 'Alternative Routes', icon: Layers }
      ]
    },
    {
      title: 'LOGISTICS',
      items: [
        { id: 'vehicles', label: 'Vehicle Tracking', icon: Truck, live: true },
        { id: 'deliveries', label: 'Delivery Management', icon: PackageCheck },
        { id: 'goods', label: 'Essential Goods', icon: ShieldCheck },
        { id: 'hubs', label: 'Logistics Hubs', icon: Building2 }
      ]
    },
    {
      title: 'EMERGENCY & DISASTER',
      items: [
        { id: 'incidents', label: 'Incident Management', icon: AlertOctagon },
        { id: 'disaster', label: 'Disaster Mode', icon: ShieldAlert, urgent: isDisasterMode },
        { id: 'nearby_hospitals', label: 'Nearby Hospitals', icon: Hospital, badge: 'OSM' },
        { id: 'safe_corridors', label: 'Safe Corridors', icon: ShieldCheck },
        { id: 'facilities', label: 'Emergency Facilities', icon: Building2 }
      ]
    },
    {
      title: 'WEATHER & HAZARDS',
      items: [
        { id: 'weather', label: 'Weather Monitor', icon: CloudSun },
        { id: 'hazards', label: 'Flood & Landslide Risk', icon: Flame },
        { id: 'hazard_map', label: 'Hazard Map', icon: AlertTriangle }
      ]
    },
    {
      title: 'ANALYTICS & REPORTS',
      items: [
        { id: 'analytics', label: 'Analytics Dashboard', icon: BarChart3 },
        { id: 'predictions', label: 'AI Predictions', icon: BrainCircuit, aiBadge: true },
        { id: 'reports', label: 'Reports & SitRep', icon: FileSpreadsheet }
      ]
    },
    {
      title: 'ADMINISTRATION',
      items: [
        { id: 'users', label: 'Users & Roles', icon: Users },
        { id: 'settings', label: 'Settings', icon: Settings }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none h-[calc(100vh-57px)] overflow-hidden">
      {/* Navigation Links with organized categories */}
      <div className="p-3 space-y-4 overflow-y-auto custom-scrollbar flex-1">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {section.title && (
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                {section.title}
              </div>
            )}

            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-slate-100'
                  } ${item.urgent && !isActive ? 'border border-red-500/50 text-red-300 bg-red-950/20 animate-pulse' : ''}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.live && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    )}
                    {item.aiBadge && (
                      <span className="flex items-center gap-0.5 text-[9px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                        <Sparkles className="w-2.5 h-2.5" /> AI
                      </span>
                    )}
                    {item.urgent && !isActive && (
                      <span className="bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                        ACTIVE
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / System Status */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/50 shrink-0">
        <div className="rounded-lg bg-slate-800/60 p-2.5 border border-slate-800 text-[11px] text-slate-300 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Jurisdiction:</span>
            <span className="font-semibold text-slate-200">8 NE States (NER)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Active Officer:</span>
            <span className="font-semibold text-emerald-400 truncate max-w-[120px]">{currentUser.name}</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-slate-700/60 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <Database className="w-3 h-3 text-slate-400" /> PostGIS Engine
            </span>
            <span className="text-emerald-400 font-mono">ONLINE</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

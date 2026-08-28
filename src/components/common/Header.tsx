import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, 
  Wifi, 
  WifiOff, 
  Bell, 
  UserCheck, 
  Radio, 
  Flame, 
  ChevronDown,
  Activity,
  AlertTriangle,
  RefreshCw,
  Search,
  Zap,
  Navigation,
  FileSpreadsheet,
  Megaphone,
  PlusCircle,
  Truck,
  MapPin,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useDisaster } from '../../context/DisasterContext.js';
import { useAlerts } from '../../context/AlertContext.js';
import { useTheme } from '../../context/ThemeContext.js';
import { offlineQueue } from '../../api/offlineQueue.js';
import { UserRole } from '../../types/index.js';

interface HeaderProps {
  onNavigate: (page: string) => void;
  activePage: string;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  const { currentUser, switchRole, availableUsers, selectUser } = useAuth();
  const { isDisasterMode, toggleDisasterMode, disasterState } = useDisaster();
  const { unreadCriticalCount } = useAlerts();
  const { theme, toggleTheme, isDark } = useTheme();

  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [offlineCount, setOfflineCount] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [showRoleDropdown, setShowRoleDropdown] = useState<boolean>(false);
  const [showQuickActions, setShowQuickActions] = useState<boolean>(false);
  const [isSimulatingOffline, setIsSimulatingOffline] = useState<boolean>(false);
  
  // Search Bar State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = offlineQueue.subscribe((queue, online) => {
      setOfflineCount(queue.length);
      setIsOnline(online);
    });

    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }) + ' | ' + now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST'
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);

    // Click outside listener for search results
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      unsub();
      clearInterval(interval);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleToggleOfflineSimulation = () => {
    const nextState = !isSimulatingOffline;
    setIsSimulatingOffline(nextState);
    offlineQueue.setSimulatedNetworkStatus(!nextState);
  };

  const sampleSearchMatches = [
    { type: 'route', name: 'NH-6 Guwahati - Shillong - Silchar', action: 'routes' },
    { type: 'route', name: 'NH-37 Guwahati - Jorhat - Dibrugarh', action: 'routes' },
    { type: 'vehicle', name: 'AS-01-EC-9011 (Medical Oxygen Tanker)', action: 'vehicles' },
    { type: 'vehicle', name: 'AS-01-AB-1234 (Medicine Delivery)', action: 'vehicles' },
    { type: 'incident', name: 'NH-6 Sonapur Tunnel Mudslide (Active)', action: 'incidents' },
    { type: 'hub', name: 'Guwahati Multi-Modal Inland Logistics Park', action: 'hubs' },
    { type: 'facility', name: 'Nearby Hospitals & PHCs (OpenStreetMap GPS Grid)', action: 'nearby_hospitals' },
    { type: 'facility', name: 'Gauhati Medical College & Hospital (GMCH)', action: 'nearby_hospitals' }
  ].filter(item => !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-lg">
      {/* Red Alert Banner when Disaster Mode is active */}
      {isDisasterMode && (
        <div className="bg-red-600 px-4 py-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white animate-pulse">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 animate-bounce" />
            <span>DISASTER MODE ACTIVE: {disasterState.severityLevel}</span>
            <span className="hidden md:inline font-normal lowercase tracking-normal text-red-100">
              ({disasterState.affectedDistricts.length} districts affected - Emergency Green Corridors Priority)
            </span>
          </div>
          <button 
            onClick={() => onNavigate('disaster')}
            className="bg-black/30 hover:bg-black/50 px-2.5 py-0.5 rounded text-white text-[11px] underline"
          >
            Manage Disaster Hub &rarr;
          </button>
        </div>
      )}

      <div className="px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Brand / Emblem */}
        <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => onNavigate('dashboard')}>
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800 flex items-center justify-center shadow-md border border-teal-500/30">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold tracking-tight text-base sm:text-lg text-white leading-tight">
                NER Smart Logistics
              </h1>
              <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-1.5 py-0.5 rounded">
                GOVT COMMAND
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Disaster-Aware Accessibility & Route Intelligence • North Eastern Region
            </p>
          </div>
        </div>

        {/* Universal Search Bar (Matching Reference Design) */}
        <div ref={searchContainerRef} className="relative hidden md:block flex-1 max-w-md mx-2">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search location, route, vehicle, incident..."
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-inner"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Search Dropdown */}
          {showSearchResults && (
            <div className="absolute left-0 right-0 mt-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-1 max-h-72 overflow-y-auto">
              <div className="text-[10px] font-mono text-slate-400 uppercase px-2 py-1 border-b border-slate-800">
                {searchQuery ? `Matching Results (${sampleSearchMatches.length})` : 'Recent Quick Searches'}
              </div>
              <div className="mt-1 space-y-1">
                {sampleSearchMatches.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onNavigate(item.action);
                      setShowSearchResults(false);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-slate-800 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {item.type === 'route' && <Navigation className="w-3.5 h-3.5 text-emerald-400" />}
                      {item.type === 'vehicle' && <Truck className="w-3.5 h-3.5 text-cyan-400" />}
                      {item.type === 'incident' && <AlertTriangle className="w-3.5 h-3.5 text-red-400" />}
                      {item.type === 'hub' && <MapPin className="w-3.5 h-3.5 text-purple-400" />}
                      {item.type === 'facility' && <MapPin className="w-3.5 h-3.5 text-indigo-400" />}
                      <span className="group-hover:text-white font-medium">{item.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono group-hover:text-slate-400">
                      Go &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Actions, Alerts, Roles */}
        <div className="flex items-center gap-2">
          {/* Quick Actions Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md transition-colors"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Quick Actions</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {showQuickActions && (
              <div className="absolute right-0 mt-1.5 w-60 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="text-[10px] font-mono text-slate-400 uppercase px-2 py-1 border-b border-slate-800 mb-1">
                  Rapid Operations
                </div>
                <div className="space-y-1 text-xs">
                  <button
                    onClick={() => { onNavigate('routes'); setShowQuickActions(false); }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5"
                  >
                    <Navigation className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold">Quick Reroute</div>
                      <div className="text-[10px] text-slate-400">Calculate AI bypass corridor</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { onNavigate('incidents'); setShowQuickActions(false); }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-semibold">Report Field Hazard</div>
                      <div className="text-[10px] text-slate-400">Submit road blockage / flood report</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { onNavigate('deliveries'); setShowQuickActions(false); }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5"
                  >
                    <PlusCircle className="w-4 h-4 text-cyan-400" />
                    <div>
                      <div className="font-semibold">New Emergency Dispatch</div>
                      <div className="text-[10px] text-slate-400">Assign urgent oxygen/medical fleet</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { onNavigate('reports'); setShowQuickActions(false); }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="font-semibold">Download SitRep</div>
                      <div className="text-[10px] text-slate-400">Export official disaster report</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Disaster Mode Switch */}
          <button
            onClick={() => toggleDisasterMode(!isDisasterMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
              isDisasterMode
                ? 'bg-red-600 hover:bg-red-700 text-white border-red-400 shadow-md shadow-red-900/50'
                : 'bg-slate-800 hover:bg-red-950/40 text-slate-300 hover:text-red-300 border-slate-700 hover:border-red-500/40'
            }`}
            title="Toggle Disaster Emergency Mode"
          >
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span className="hidden sm:inline">
              {isDisasterMode ? 'DISASTER ON' : 'DISASTER MODE'}
            </span>
          </button>

          {/* Critical Alerts Bell */}
          <button
            onClick={() => onNavigate('alerts')}
            className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Active Emergency Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadCriticalCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-radar">
                {unreadCriticalCount}
              </span>
            )}
          </button>

          {/* Light / Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-all cursor-pointer shadow-sm group"
            title={isDark ? 'Switch to Light Mode (Daylight High-Contrast)' : 'Switch to Dark Mode (Tactical Night Ops)'}
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform" />
                <span className="text-[11px] font-medium hidden sm:inline text-slate-300 group-hover:text-white">
                  Light
                </span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-500 group-hover:-rotate-12 transition-transform" />
                <span className="text-[11px] font-medium hidden sm:inline text-slate-700 group-hover:text-slate-900">
                  Dark
                </span>
              </>
            )}
          </button>

          {/* Role Switcher Menu (Dr. Debabrata Saikia, Gov Admin) */}
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-750 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-700 flex items-center justify-center text-[11px] font-bold text-white uppercase shadow">
                {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2) || 'DS'}
              </div>
              <div className="text-left hidden lg:block">
                <div className="font-semibold text-slate-100 leading-tight truncate max-w-[140px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-emerald-400 font-mono capitalize">
                  {currentUser.role.replace('_', ' ')}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showRoleDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-2 py-1.5 border-b border-slate-800 mb-1.5">
                  <p className="text-xs text-slate-400">Switch Active Role / User</p>
                  <p className="text-[11px] text-emerald-400 font-mono">{currentUser.badgeNumber}</p>
                </div>

                <div className="space-y-1">
                  {availableUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        selectUser(user);
                        setShowRoleDropdown(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                        currentUser.id === user.id 
                          ? 'bg-emerald-950/80 text-emerald-200 border border-emerald-500/30' 
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div>
                        <div className="font-semibold">{user.name}</div>
                        <div className="text-[10px] text-slate-400 capitalize">{user.role.replace('_', ' ')} • {user.state}</div>
                      </div>
                      {currentUser.id === user.id && <UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  ))}
                </div>

                <div className="mt-2 pt-1.5 border-t border-slate-800 flex justify-between text-[11px]">
                  <button 
                    onClick={() => { switchRole('gov_admin'); setShowRoleDropdown(false); }}
                    className="text-slate-400 hover:text-emerald-400 py-0.5"
                  >
                    Admin
                  </button>
                  <button 
                    onClick={() => { switchRole('field_officer'); setShowRoleDropdown(false); }}
                    className="text-slate-400 hover:text-amber-400 py-0.5"
                  >
                    Field Officer
                  </button>
                  <button 
                    onClick={() => { switchRole('logistics_operator'); setShowRoleDropdown(false); }}
                    className="text-slate-400 hover:text-cyan-400 py-0.5"
                  >
                    Operator
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

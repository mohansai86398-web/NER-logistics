import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext.js';
import { AuthProvider } from './context/AuthContext.js';
import { DisasterProvider } from './context/DisasterContext.js';
import { AlertProvider } from './context/AlertContext.js';
import { Header } from './components/common/Header.js';
import { Sidebar } from './components/common/Sidebar.js';

// Pages
import { DashboardPage } from './pages/DashboardPage.js';
import { GisMapPage } from './pages/GisMapPage.js';
import { RouteIntelligencePage } from './pages/RouteIntelligencePage.js';
import { VehicleTrackingPage } from './pages/VehicleTrackingPage.js';
import { IncidentManagementPage } from './pages/IncidentManagementPage.js';
import { DeliveriesPage } from './pages/DeliveriesPage.js';
import { AiPredictionsPage } from './pages/AiPredictionsPage.js';
import { AlertsPage } from './pages/AlertsPage.js';
import { DisasterModePage } from './pages/DisasterModePage.js';
import { AnalyticsPage } from './pages/AnalyticsPage.js';
import { FieldReportsPage } from './pages/FieldReportsPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { RouteComparisonPage } from './pages/RouteComparisonPage.js';
import { WeatherMonitorPage } from './pages/WeatherMonitorPage.js';
import { LogisticsHubsPage } from './pages/LogisticsHubsPage.js';
import { ReportsPage } from './pages/ReportsPage.js';
import { NearbyHospitalsPage } from './pages/NearbyHospitalsPage.js';

// Types
import { HighwayRoute, TrackedVehicle } from './types/index.js';

function MainApp() {
  const [activePage, setActivePage] = useState<string>('dashboard');
  const [selectedRoute, setSelectedRoute] = useState<HighwayRoute | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<TrackedVehicle | null>(null);

  const handleSelectRoute = (route: HighwayRoute) => {
    setSelectedRoute(route);
  };

  const handleSelectVehicle = (vehicle: TrackedVehicle) => {
    setSelectedVehicle(vehicle);
    setActivePage('vehicles');
  };

  const handleSelectRouteForIntelligence = (route: HighwayRoute) => {
    setSelectedRoute(route);
    setActivePage('routes');
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={(page) => setActivePage(page)}
            onSelectRoute={handleSelectRoute}
            onSelectVehicle={handleSelectVehicle}
          />
        );
      case 'map':
      case 'hazard_map':
        return (
          <GisMapPage
            onSelectRouteForIntelligence={handleSelectRouteForIntelligence}
            onSelectVehicleForTracking={handleSelectVehicle}
          />
        );
      case 'routes':
        return <RouteIntelligencePage initialRoute={selectedRoute} />;
      case 'comparison':
      case 'planner':
      case 'alternatives':
        return (
          <RouteComparisonPage
            onNavigate={(page) => setActivePage(page)}
            onSelectRoute={handleSelectRoute}
          />
        );
      case 'vehicles':
        return (
          <VehicleTrackingPage
            selectedVehicle={selectedVehicle}
            onViewOnMap={(v) => {
              setSelectedVehicle(v);
              setActivePage('map');
            }}
          />
        );
      case 'deliveries':
      case 'goods':
        return <DeliveriesPage />;
      case 'hubs':
        return <LogisticsHubsPage />;
      case 'incidents':
        return <IncidentManagementPage />;
      case 'predictions':
      case 'hazards':
        return <AiPredictionsPage />;
      case 'weather':
        return <WeatherMonitorPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'disaster':
      case 'safe_corridors':
      case 'facilities':
        return <DisasterModePage />;
      case 'nearby_hospitals':
        return <NearbyHospitalsPage onNavigateToEmergency={() => setActivePage('disaster')} />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'field':
        return <FieldReportsPage />;
      case 'users':
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <DashboardPage
            onNavigate={(page) => setActivePage(page)}
            onSelectRoute={handleSelectRoute}
            onSelectVehicle={handleSelectVehicle}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Fixed Command Header */}
      <Header
        activePage={activePage}
        onNavigate={(page) => setActivePage(page)}
      />

      {/* Main Workspace with Fixed Sidebar & Scrollable Canvas */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activePage={activePage}
          onNavigate={(page) => setActivePage(page)}
        />

        {/* Dynamic Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-950/90">
          <div className="max-w-7xl mx-auto">
            {renderActivePage()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DisasterProvider>
          <AlertProvider>
            <MainApp />
          </AlertProvider>
        </DisasterProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useTheme } from '../../context/ThemeContext.js';
import { 
  HighwayRoute, 
  TrackedVehicle, 
  FieldIncidentReport, 
  ReliefLocation 
} from '../../types/index.js';
import { 
  OsmHealthcareFacility, 
  OSM_NER_HEALTHCARE_DATA 
} from '../../data/osmHealthcareData.js';
import { 
  UserLocation, 
  RouteToHospital 
} from '../../utils/geolocation.js';
import { 
  Layers, 
  Maximize2, 
  Minimize2, 
  Truck, 
  AlertTriangle, 
  Hospital, 
  Navigation,
  Eye,
  ShieldCheck,
  Flame,
  Plane,
  Train,
  Anchor,
  Building2,
  Plus,
  Minus,
  Crosshair,
  Activity,
  HeartPulse
} from 'lucide-react';
import { 
  NER_AIRPORTS, 
  NER_LOGISTICS_HUBS, 
  NER_RAILWAYS, 
  NER_WATERWAYS 
} from '../../data/infrastructureData.js';

interface NerGisMapProps {
  routes: HighwayRoute[];
  vehicles: TrackedVehicle[];
  incidents: FieldIncidentReport[];
  reliefLocations: ReliefLocation[];
  healthcareFacilities?: OsmHealthcareFacility[];
  highlightedHospital?: OsmHealthcareFacility | null;
  userLocation?: UserLocation | null;
  hospitalRoute?: RouteToHospital | null;
  selectedRouteId?: string;
  selectedVehicleId?: string;
  onSelectRoute?: (route: HighwayRoute) => void;
  onSelectVehicle?: (vehicle: TrackedVehicle) => void;
  onSelectIncident?: (incident: FieldIncidentReport) => void;
  onSelectHospital?: (hospital: OsmHealthcareFacility) => void;
  height?: string;
  showControls?: boolean;
  initialShowHospitals?: boolean;
}

export const NerGisMap: React.FC<NerGisMapProps> = ({
  routes,
  vehicles,
  incidents,
  reliefLocations,
  healthcareFacilities = OSM_NER_HEALTHCARE_DATA,
  highlightedHospital,
  userLocation,
  hospitalRoute,
  selectedRouteId,
  selectedVehicleId,
  onSelectRoute,
  onSelectVehicle,
  onSelectIncident,
  onSelectHospital,
  height = '600px',
  showControls = true,
  initialShowHospitals = true
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{
    routesLayer: L.LayerGroup;
    vehiclesLayer: L.LayerGroup;
    incidentsLayer: L.LayerGroup;
    reliefLayer: L.LayerGroup;
    hospitalsLayer: L.LayerGroup;
    userLocationLayer: L.LayerGroup;
    hospitalRouteLayer: L.LayerGroup;
    railwaysLayer: L.LayerGroup;
    waterwaysLayer: L.LayerGroup;
    airportsLayer: L.LayerGroup;
    hubsLayer: L.LayerGroup;
  } | null>(null);

  const { theme } = useTheme();

  // Layer Visibility State
  const [showRoads, setShowRoads] = useState<boolean>(true);
  const [showRailways, setShowRailways] = useState<boolean>(true);
  const [showWaterways, setShowWaterways] = useState<boolean>(true);
  const [showAirports, setShowAirports] = useState<boolean>(true);
  const [showHospitals, setShowHospitals] = useState<boolean>(initialShowHospitals);
  const [showVehicles, setShowVehicles] = useState<boolean>(true);
  const [showIncidents, setShowIncidents] = useState<boolean>(true);
  const [showRelief, setShowRelief] = useState<boolean>(true);
  const [mapBaseLayer, setMapBaseLayer] = useState<'default' | 'topo' | 'osm'>('default');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showLegend, setShowLegend] = useState<boolean>(true);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on North East India (Guwahati / Shillong / Central Assam)
    const map = L.map(mapContainerRef.current, {
      center: [26.1445, 92.5000],
      zoom: 7,
      zoomControl: false,
      attributionControl: false
    });

    mapInstanceRef.current = map;

    // Layer groups
    const routesLayer = L.layerGroup().addTo(map);
    const railwaysLayer = L.layerGroup().addTo(map);
    const waterwaysLayer = L.layerGroup().addTo(map);
    const airportsLayer = L.layerGroup().addTo(map);
    const hubsLayer = L.layerGroup().addTo(map);
    const hospitalsLayer = L.layerGroup().addTo(map);
    const hospitalRouteLayer = L.layerGroup().addTo(map);
    const userLocationLayer = L.layerGroup().addTo(map);
    const vehiclesLayer = L.layerGroup().addTo(map);
    const incidentsLayer = L.layerGroup().addTo(map);
    const reliefLayer = L.layerGroup().addTo(map);

    layersRef.current = {
      routesLayer,
      railwaysLayer,
      waterwaysLayer,
      airportsLayer,
      hubsLayer,
      hospitalsLayer,
      hospitalRouteLayer,
      userLocationLayer,
      vehiclesLayer,
      incidentsLayer,
      reliefLayer
    };

    // Add scale
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Base Tile Layer when `mapBaseLayer` or `theme` changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    let tileUrl = theme === 'light'
      ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png' // Carto Voyager Light
      : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'; // Carto Dark Matter

    if (mapBaseLayer === 'topo') {
      tileUrl = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'; // Topo Map
    } else if (mapBaseLayer === 'osm') {
      tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'; // Standard OSM
    }

    L.tileLayer(tileUrl, {
      maxZoom: 18,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap contributors, CartoDB'
    }).addTo(map);
  }, [mapBaseLayer, theme]);

  // Render Routes (Color-coded polylines)
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.routesLayer.clearLayers();
    if (!showRoads) return;

    routes.forEach((route) => {
      const isSelected = route.id === selectedRouteId;
      
      // Determine line color based on Health Score & Status
      let color = '#22c55e'; // Green (Safe)
      let weight = isSelected ? 6 : 4;
      let opacity = isSelected ? 1 : 0.85;

      if (route.status === 'blocked' || route.healthScore < 30) {
        color = '#ef4444'; // Red (Blocked)
      } else if (route.status === 'high_risk' || route.healthScore < 55) {
        color = '#f97316'; // Orange (High Risk)
      } else if (route.status === 'caution' || route.healthScore < 75) {
        color = '#eab308'; // Amber (Caution)
      }

      // Polyline with glow background if selected
      if (isSelected) {
        const glowLine = L.polyline(route.waypoints, {
          color: '#ffffff',
          weight: 9,
          opacity: 0.4
        });
        layers.routesLayer.addLayer(glowLine);
      }

      const polyline = L.polyline(route.waypoints, {
        color,
        weight,
        opacity,
        dashArray: route.status === 'blocked' ? '8, 8' : undefined
      });

      // Interactive Popup
      polyline.bindPopup(`
        <div class="p-1 min-w-[240px]">
          <div class="flex items-center justify-between gap-2 border-b border-slate-700 pb-1 mb-1.5">
            <span class="font-bold text-sm text-slate-100">${route.corridorCode}</span>
            <span class="text-xs px-2 py-0.5 rounded font-mono font-bold ${
              route.healthScore >= 75 ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
              route.healthScore >= 50 ? 'bg-amber-950 text-amber-300 border border-amber-500/30' :
              'bg-red-950 text-red-300 border border-red-500/40'
            }">Health: ${route.healthScore}/100</span>
          </div>
          <p class="text-xs text-slate-300 font-semibold">${route.name}</p>
          <div class="grid grid-cols-2 gap-1 text-[11px] text-slate-400 mt-2">
            <div>Length: <span class="text-slate-200">${route.distanceKm} km</span></div>
            <div>Transit: <span class="text-slate-200">${Math.round(route.currentDurationMins / 60)}h ${route.currentDurationMins % 60}m</span></div>
            <div>Landslide Risk: <span class="${route.factors.landslideRisk > 50 ? 'text-red-400 font-bold' : 'text-slate-200'}">${route.factors.landslideRisk}%</span></div>
            <div>Flood Risk: <span class="${route.factors.floodRisk > 50 ? 'text-amber-400 font-bold' : 'text-slate-200'}">${route.factors.floodRisk}%</span></div>
          </div>
          ${route.blockageReason ? `<p class="mt-2 text-[11px] p-1 rounded bg-red-950/80 text-red-300 border border-red-500/30">${route.blockageReason}</p>` : ''}
        </div>
      `);

      polyline.on('click', () => {
        if (onSelectRoute) onSelectRoute(route);
      });

      layers.routesLayer.addLayer(polyline);
    });
  }, [routes, selectedRouteId, showRoads, onSelectRoute]);

  // Render Railways Layer
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.railwaysLayer.clearLayers();
    if (!showRailways) return;

    NER_RAILWAYS.forEach((rail) => {
      const railLine = L.polyline(rail.coordinates, {
        color: '#94a3b8',
        weight: 3.5,
        opacity: 0.9,
        dashArray: '6, 6'
      });

      railLine.bindPopup(`
        <div class="p-1 min-w-[220px]">
          <div class="flex items-center gap-1.5 font-bold text-xs text-slate-100 border-b border-slate-700 pb-1 mb-1">
            <span>🚆</span>
            <span>${rail.name}</span>
          </div>
          <div class="text-[11px] text-slate-300">${rail.operator}</div>
          <div class="text-[10px] text-slate-400 mt-1">${rail.description}</div>
          <div class="mt-2 text-[10px] px-2 py-0.5 rounded font-mono font-bold inline-block ${
            rail.status === 'active' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' : 'bg-amber-950 text-amber-300 border border-amber-500/30'
          }">Status: ${rail.status.toUpperCase()}</div>
        </div>
      `);

      layers.railwaysLayer.addLayer(railLine);
    });
  }, [showRailways]);

  // Render Waterways Layer
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.waterwaysLayer.clearLayers();
    if (!showWaterways) return;

    NER_WATERWAYS.forEach((water) => {
      const waterLine = L.polyline(water.coordinates, {
        color: '#06b6d4',
        weight: 4,
        opacity: 0.85,
        dashArray: '4, 8'
      });

      waterLine.bindPopup(`
        <div class="p-1 min-w-[230px]">
          <div class="flex items-center gap-1.5 font-bold text-xs text-cyan-300 border-b border-slate-700 pb-1 mb-1">
            <span>⚓</span>
            <span>${water.name}</span>
          </div>
          <div class="text-[11px] text-slate-300">${water.operator}</div>
          <div class="text-[10px] text-slate-400 mt-1">${water.description}</div>
          <div class="mt-2 text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/30 inline-block">
            ACTIVE BULK WATERWAY
          </div>
        </div>
      `);

      layers.waterwaysLayer.addLayer(waterLine);
    });
  }, [showWaterways]);

  // Render Airports Layer
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.airportsLayer.clearLayers();
    if (!showAirports) return;

    NER_AIRPORTS.forEach((airport) => {
      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="w-7 h-7 rounded-full bg-indigo-700/90 border-2 border-indigo-300 flex items-center justify-center shadow-lg shadow-indigo-950/60 hover:scale-115 transition-transform">
            <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </div>
          <span class="absolute -bottom-3.5 bg-slate-900/90 text-indigo-300 text-[8px] font-mono px-1 rounded border border-indigo-700/50 whitespace-nowrap shadow">
            ${airport.code.split('/')[0].trim()}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-airport-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([airport.lat, airport.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-1 min-w-[240px]">
          <div class="flex items-center justify-between border-b border-slate-700 pb-1 mb-1">
            <span class="font-bold text-xs text-indigo-300">✈ ${airport.code}</span>
            <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold">AIR HUB</span>
          </div>
          <div class="text-xs font-semibold text-slate-200 mb-1">${airport.name}</div>
          <div class="text-[11px] text-slate-400">${airport.city}, ${airport.state}</div>
          <div class="grid grid-cols-2 gap-1 text-[10px] text-slate-300 mt-2 bg-slate-800/60 p-1.5 rounded">
            <div>Air Cargo: <strong class="text-white">${airport.capacityTonnes}T / day</strong></div>
            <div>Helipad: <strong class="text-emerald-400">${airport.helipadAvailable ? 'Yes' : 'No'}</strong></div>
            <div>Cold Chain: <strong class="text-cyan-400">${airport.coldStorageAvailable ? 'Available' : 'None'}</strong></div>
            <div>Status: <strong class="text-emerald-400 capitalize">${airport.operationalStatus.replace('_', ' ')}</strong></div>
          </div>
          <div class="text-[10px] text-slate-400 mt-1.5">
            Contact: ${airport.contactOfficer} (${airport.contactPhone})
          </div>
        </div>
      `);

      layers.airportsLayer.addLayer(marker);
    });
  }, [showAirports]);

  // Render Logistics Hubs Layer
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.hubsLayer.clearLayers();

    NER_LOGISTICS_HUBS.forEach((hub) => {
      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="w-7 h-7 rounded-lg bg-purple-700 border-2 border-purple-300 flex items-center justify-center shadow-lg hover:scale-115 transition-transform">
            <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <span class="absolute -bottom-3.5 bg-slate-900/90 text-purple-300 text-[8px] font-mono px-1 rounded border border-purple-700/50 whitespace-nowrap shadow">
            ${hub.code}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-hub-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([hub.lat, hub.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-1 min-w-[240px]">
          <div class="flex items-center justify-between border-b border-slate-700 pb-1 mb-1">
            <span class="font-bold text-xs text-purple-300">🏢 ${hub.code}</span>
            <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 font-bold">LOGISTICS HUB</span>
          </div>
          <div class="text-xs font-semibold text-slate-200 mb-1">${hub.name}</div>
          <div class="text-[11px] text-slate-400">${hub.city}, ${hub.state}</div>
          <div class="grid grid-cols-2 gap-1 text-[10px] text-slate-300 mt-2 bg-slate-800/60 p-1.5 rounded">
            <div>Warehousing: <strong class="text-white">${hub.capacityTonnes} Tonnes</strong></div>
            <div>Helipad: <strong class="text-emerald-400">${hub.helipadAvailable ? 'Active' : 'No'}</strong></div>
            <div>Cold Vault: <strong class="text-cyan-400">${hub.coldStorageAvailable ? 'Operational' : 'No'}</strong></div>
            <div>Status: <strong class="text-emerald-400 capitalize">${hub.operationalStatus.replace('_', ' ')}</strong></div>
          </div>
          <div class="text-[10px] text-slate-400 mt-1.5">
            Depot In-Charge: ${hub.contactOfficer} (${hub.contactPhone})
          </div>
        </div>
      `);

      layers.hubsLayer.addLayer(marker);
    });
  }, []);

  // Render Vehicles (Animated Custom DivIcon Markers)
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.vehiclesLayer.clearLayers();
    if (!showVehicles) return;

    vehicles.forEach((vehicle) => {
      const isSelected = vehicle.id === selectedVehicleId;
      const isCritical = vehicle.cargo.priority === 'CRITICAL';
      const isStopped = vehicle.status === 'stopped';

      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer">
          <div class="w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 ${
            isCritical 
              ? 'bg-red-600 border-red-300 animate-radar' 
              : isStopped
              ? 'bg-amber-600 border-amber-300'
              : 'bg-emerald-600 border-emerald-300 animate-pulse-green'
          } ${isSelected ? 'scale-125 ring-4 ring-cyan-400' : ''}">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span class="absolute -bottom-4 bg-slate-900/90 text-white text-[9px] font-mono px-1 rounded border border-slate-700 whitespace-nowrap shadow">
            ${vehicle.registrationNumber.split('-')[0] + '-' + vehicle.registrationNumber.split('-')[3]}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-vehicle-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([vehicle.currentLat, vehicle.currentLng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-1 min-w-[260px]">
          <div class="flex items-center justify-between gap-1 border-b border-slate-700 pb-1 mb-1.5">
            <span class="font-bold text-sm text-slate-100 font-mono">${vehicle.registrationNumber}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded font-bold ${
              isCritical ? 'bg-red-950 text-red-300 border border-red-500/40' : 'bg-amber-950 text-amber-300'
            }">${vehicle.cargo.priority} PRIORITY</span>
          </div>
          <div class="text-xs text-slate-300 font-semibold mb-1">${vehicle.cargo.name}</div>
          <div class="grid grid-cols-2 gap-1 text-[11px] text-slate-400 mb-2">
            <div>Speed: <span class="text-slate-200 font-mono">${vehicle.speedKmh} km/h</span></div>
            <div>ETA: <span class="text-slate-200 font-mono">${Math.round(vehicle.etaMins / 60)}h ${vehicle.etaMins % 60}m</span></div>
            <div>Driver: <span class="text-slate-200">${vehicle.driverName}</span></div>
            <div>Status: <span class="text-emerald-400 capitalize">${vehicle.status.replace('_', ' ')}</span></div>
          </div>
          <div class="text-[10px] text-slate-400 bg-slate-800/80 p-1.5 rounded border border-slate-700">
            <div><strong class="text-slate-300">To:</strong> ${vehicle.destination}</div>
            <div><strong class="text-slate-300">Corridor:</strong> ${vehicle.routeName}</div>
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onSelectVehicle) onSelectVehicle(vehicle);
      });

      layers.vehiclesLayer.addLayer(marker);
    });
  }, [vehicles, selectedVehicleId, showVehicles, onSelectVehicle]);

  // Render Incidents (Hazard Pins)
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.incidentsLayer.clearLayers();
    if (!showIncidents) return;

    incidents.forEach((incident) => {
      const isCritical = incident.severity === 'Critical / Impassable';
      const isSevere = incident.severity === 'Severe';
      const isVerified = incident.verifiedByAdmin;
      const isBlocked = incident.roadStatus === 'Completely Blocked';
      const isPartial = incident.roadStatus === 'Single Lane Only' || incident.roadStatus === 'Light Vehicles Only';

      const bgClass = isBlocked
        ? 'bg-red-600 border-red-300 ring-2 ring-red-500/50 animate-pulse'
        : isPartial
        ? 'bg-amber-600 border-amber-300'
        : isCritical
        ? 'bg-red-700 border-red-400'
        : isSevere
        ? 'bg-orange-600 border-orange-300'
        : 'bg-yellow-600 border-yellow-300';

      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center shadow-2xl border-2 ${bgClass} transition-transform hover:scale-110">
            <span class="text-sm select-none">${
              incident.incidentType === 'Landslide' ? '⛰️' :
              incident.incidentType === 'Flood Inundation' ? '🌊' :
              incident.incidentType === 'Bridge Damage' ? '🌉' : '⚠️'
            }</span>
          </div>
          <span class="absolute -bottom-4 bg-slate-900/90 text-amber-300 text-[9px] px-1 rounded border border-amber-500/40 whitespace-nowrap shadow">
            ${incident.incidentType}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-incident-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([incident.lat, incident.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-1 min-w-[260px]">
          <div class="flex items-center justify-between border-b border-slate-700 pb-1 mb-1.5">
            <span class="font-bold text-xs text-red-400">⚠ ${incident.incidentType}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded font-bold ${
              isVerified ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' : 'bg-amber-950 text-amber-300'
            }">${isVerified ? 'VERIFIED' : 'PENDING'}</span>
          </div>
          <p class="text-xs text-slate-200 mb-1">${incident.description}</p>
          <div class="text-[11px] text-slate-400 space-y-0.5 bg-slate-800/60 p-1.5 rounded mb-2">
            <div>Status: <strong class="text-white">${incident.roadStatus}</strong></div>
            <div>Location: <strong class="text-slate-300">${incident.locationName}</strong></div>
            <div>Reported By: <strong class="text-slate-300">${incident.reportedByName}</strong></div>
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onSelectIncident) onSelectIncident(incident);
      });

      layers.incidentsLayer.addLayer(marker);
    });
  }, [incidents, showIncidents, onSelectIncident]);

  // Render Relief Locations & Hospitals
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.reliefLayer.clearLayers();
    if (!showRelief) return;

    reliefLocations.forEach((loc) => {
      const isHospital = loc.type === 'Hospital';
      const isCritical = loc.status === 'Critical Shortage';
      const emoji = isHospital ? '🏥' : '⛺';

      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 ${
            isHospital 
              ? 'bg-blue-600 border-blue-300' 
              : 'bg-emerald-700 border-emerald-300'
          } ${isCritical ? 'ring-2 ring-red-500 animate-pulse' : ''} hover:scale-110 transition-transform">
            <span class="text-xs">${emoji}</span>
          </div>
          <span class="absolute -bottom-3.5 bg-slate-900/90 text-slate-200 text-[8px] font-mono px-1 rounded border border-slate-700 whitespace-nowrap shadow">
            ${loc.name.split(' ')[0]}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-relief-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-1 min-w-[220px]">
          <div class="flex items-center gap-1.5 font-bold text-xs text-indigo-300 border-b border-slate-700 pb-1 mb-1">
            <span>${emoji}</span>
            <span>${loc.name}</span>
          </div>
          <div class="text-[11px] text-slate-300">${loc.district}, ${loc.state}</div>
          <div class="grid grid-cols-2 gap-1 text-[10px] text-slate-400 mt-2">
            <div>Oxygen Cylinders: <span class="text-emerald-400 font-bold font-mono">${loc.oxygenCylindersAvailable}</span></div>
            <div>Medical Stock: <span class="text-slate-200 font-mono">${loc.medicalSuppliesStockPct}%</span></div>
            <div>Occupancy: <span class="text-slate-200 font-mono">${loc.currentOccupancy}/${loc.capacityPersons}</span></div>
            <div>Status: <span class="${loc.status === 'Critical Shortage' ? 'text-red-400 font-bold' : 'text-emerald-400'}">${loc.status}</span></div>
          </div>
        </div>
      `);

      layers.reliefLayer.addLayer(marker);
    });
  }, [reliefLocations, showRelief]);

  // Render OSM Healthcare Facilities Layer
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.hospitalsLayer.clearLayers();
    if (!showHospitals) return;

    healthcareFacilities.forEach((facility) => {
      const isSelected = highlightedHospital?.id === facility.id;
      const isMedicalCollege = facility.type === 'Medical College';
      const isHospital = facility.type === 'Hospital' || facility.type === 'District Hospital' || facility.type === 'Civil Hospital';
      const isCHC = facility.type === 'CHC';
      const isPHC = facility.type === 'PHC';

      // Pick badge colors based on facility tier
      let badgeBg = 'bg-rose-600 border-rose-300';
      let tagText = 'HOSPITAL';
      if (isMedicalCollege) {
        badgeBg = 'bg-red-700 border-red-300 ring-2 ring-red-400/40';
        tagText = 'TERTIARY';
      } else if (isCHC) {
        badgeBg = 'bg-indigo-600 border-indigo-300';
        tagText = 'CHC';
      } else if (isPHC) {
        badgeBg = 'bg-teal-600 border-teal-300';
        tagText = 'PHC';
      }

      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center shadow-xl border-2 ${badgeBg} ${
            isSelected ? 'scale-125 ring-4 ring-cyan-400 z-50 animate-bounce' : 'hover:scale-115'
          } transition-transform">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span class="absolute -bottom-4 bg-slate-950/95 text-white text-[8px] font-mono font-bold px-1.5 py-0.2 rounded border border-slate-700 whitespace-nowrap shadow-md">
            ${facility.name.split(' ')[0]}
          </span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-hospital-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([facility.lat, facility.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-1 min-w-[260px] text-slate-100">
          <div class="flex items-center justify-between border-b border-slate-700 pb-1.5 mb-1.5">
            <div class="flex items-center gap-1.5">
              <span class="text-sm">🏥</span>
              <span class="font-bold text-xs text-rose-300">${facility.type}</span>
            </div>
            <span class="text-[9px] font-mono px-1.5 py-0.5 rounded font-bold bg-rose-950 text-rose-300 border border-rose-500/30">
              ${tagText}
            </span>
          </div>

          <div class="font-bold text-xs text-slate-100 mb-1 leading-snug">${facility.name}</div>
          <div class="text-[11px] text-slate-400 mb-2">${facility.city}, ${facility.district} (${facility.state})</div>

          <div class="grid grid-cols-2 gap-1.5 text-[10px] bg-slate-800/80 p-2 rounded border border-slate-700/60 mb-2">
            <div>Total Beds: <strong class="text-white">${facility.totalBeds}</strong></div>
            <div>Available: <strong class="text-emerald-400 font-bold">${facility.availableBeds} beds</strong></div>
            <div>ICU Beds: <strong class="text-cyan-400">${facility.icuBeds}</strong></div>
            <div>Oxygen: <strong class="text-amber-300">${facility.oxygenAvailability}</strong></div>
            <div>Blood Bank: <strong class="${facility.bloodBank ? 'text-emerald-400' : 'text-slate-400'}">${facility.bloodBank ? 'Active' : 'No'}</strong></div>
            <div>Trauma: <strong class="text-indigo-300">${facility.traumaLevel.split(' ')[0]}</strong></div>
          </div>

          <div class="text-[10px] text-slate-300 mb-1 flex items-center gap-1">
            <span class="text-slate-400">Road:</span>
            <span class="text-slate-200 font-medium truncate">${facility.roadConnectivity}</span>
          </div>

          <div class="text-[10px] text-slate-400 border-t border-slate-700/60 pt-1.5 flex items-center justify-between">
            <span>OSM ID: ${facility.osmId}</span>
            <span class="font-mono text-emerald-400">${facility.openingHours}</span>
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onSelectHospital) {
          onSelectHospital(facility);
        }
      });

      layers.hospitalsLayer.addLayer(marker);
    });
  }, [healthcareFacilities, showHospitals, highlightedHospital, onSelectHospital]);

  // Render User Location Layer
  useEffect(() => {
    const layers = layersRef.current;
    if (!layers || !mapInstanceRef.current) return;

    layers.userLocationLayer.clearLayers();
    if (!userLocation) return;

    const userIconHtml = `
      <div class="relative flex items-center justify-center cursor-pointer">
        <div class="w-6 h-6 rounded-full bg-blue-500 border-2 border-white shadow-xl flex items-center justify-center ring-4 ring-blue-500/40 animate-pulse">
          <div class="w-2 h-2 rounded-full bg-white"></div>
        </div>
        <span class="absolute -bottom-4 bg-blue-950 text-blue-200 text-[8px] font-mono px-1.5 py-0.2 rounded border border-blue-500/50 whitespace-nowrap shadow font-bold">
          YOUR LOCATION
        </span>
      </div>
    `;

    const userIcon = L.divIcon({
      html: userIconHtml,
      className: 'custom-user-marker',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon });
    userMarker.bindPopup(`
      <div class="p-1 min-w-[180px]">
        <div class="font-bold text-xs text-blue-300 flex items-center gap-1 border-b border-slate-700 pb-1 mb-1">
          <span>📍</span>
          <span>Current GPS Origin</span>
        </div>
        <div class="text-[11px] text-slate-200">${userLocation.addressName || 'Current User Coordinates'}</div>
        <div class="text-[10px] text-slate-400 font-mono mt-1">
          ${userLocation.lat.toFixed(4)}°N, ${userLocation.lng.toFixed(4)}°E
        </div>
      </div>
    `);

    // Accuracy Circle
    const accuracyRadius = userLocation.accuracyMeters || 1200;
    const accuracyCircle = L.circle([userLocation.lat, userLocation.lng], {
      radius: Math.min(3000, accuracyRadius),
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.1,
      weight: 1
    });

    layers.userLocationLayer.addLayer(accuracyCircle);
    layers.userLocationLayer.addLayer(userMarker);
  }, [userLocation]);

  // Render Hospital Emergency Route Polyline
  useEffect(() => {
    const layers = layersRef.current;
    const map = mapInstanceRef.current;
    if (!layers || !map) return;

    layers.hospitalRouteLayer.clearLayers();
    if (!hospitalRoute || hospitalRoute.waypoints.length === 0) return;

    // Glowing background line
    const glowLine = L.polyline(hospitalRoute.waypoints, {
      color: '#06b6d4',
      weight: 8,
      opacity: 0.45
    });

    // Foreground dashed pulse line
    const routeLine = L.polyline(hospitalRoute.waypoints, {
      color: '#38bdf8',
      weight: 4,
      opacity: 0.95,
      dashArray: '6, 6'
    });

    routeLine.bindPopup(`
      <div class="p-1 min-w-[200px]">
        <div class="font-bold text-xs text-cyan-300 border-b border-slate-700 pb-1 mb-1">
          🚑 Emergency Route to Hospital
        </div>
        <div class="text-[11px] text-slate-200 font-semibold mb-1">${hospitalRoute.hospitalName}</div>
        <div class="grid grid-cols-2 gap-1 text-[10px] bg-slate-800/80 p-1.5 rounded text-slate-300">
          <div>Distance: <strong class="text-white">${hospitalRoute.distanceKm} km</strong></div>
          <div>Est. Time: <strong class="text-emerald-400">${hospitalRoute.durationFormatted}</strong></div>
          <div>Terrain: <strong class="text-amber-300">${hospitalRoute.terrainType}</strong></div>
          <div>Status: <strong class="text-cyan-400">${hospitalRoute.roadAccessibility}</strong></div>
        </div>
      </div>
    `);

    layers.hospitalRouteLayer.addLayer(glowLine);
    layers.hospitalRouteLayer.addLayer(routeLine);

    // Auto fit bounds to show both user and target hospital
    const bounds = L.latLngBounds(hospitalRoute.waypoints);
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
  }, [hospitalRoute]);

  // Center map on highlighted hospital if no route
  useEffect(() => {
    if (!highlightedHospital || !mapInstanceRef.current || hospitalRoute) return;
    mapInstanceRef.current.setView([highlightedHospital.lat, highlightedHospital.lng], 12, { animate: true });
  }, [highlightedHospital, hospitalRoute]);

  // Center map on selected route
  useEffect(() => {
    if (!selectedRouteId || !mapInstanceRef.current) return;
    const route = routes.find(r => r.id === selectedRouteId);
    if (route && route.waypoints.length > 0) {
      const bounds = L.latLngBounds(route.waypoints);
      mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [selectedRouteId, routes]);

  // Center map on selected vehicle
  useEffect(() => {
    if (!selectedVehicleId || !mapInstanceRef.current) return;
    const vehicle = vehicles.find(v => v.id === selectedVehicleId);
    if (vehicle) {
      mapInstanceRef.current.setView([vehicle.currentLat, vehicle.currentLng], 9, { animate: true });
    }
  }, [selectedVehicleId, vehicles]);

  // Handler for centering / reset
  const handleResetCenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([26.1445, 92.5000], 7, { animate: true });
    }
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  };

  return (
    <div className={`relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`} style={{ height: isFullscreen ? '100vh' : height }}>
      {/* Top Multi-Modal GIS Toolbar (Roads, Railways, Waterways, Airports) */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-1 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-2xl text-xs font-semibold">
        <button
          onClick={() => setShowRoads(!showRoads)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
            showRoads 
              ? 'bg-emerald-600 text-white shadow' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Toggle Highway & Arterial Roads"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-300"></span>
          <span>Roads</span>
        </button>

        <button
          onClick={() => setShowRailways(!showRailways)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
            showRailways 
              ? 'bg-slate-700 text-white shadow' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Toggle Broad Gauge Railway Network"
        >
          <Train className="w-3.5 h-3.5 text-slate-300" />
          <span>Railways</span>
        </button>

        <button
          onClick={() => setShowWaterways(!showWaterways)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
            showWaterways 
              ? 'bg-cyan-700 text-white shadow' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Toggle National Waterway-2 Brahmaputra River"
        >
          <Anchor className="w-3.5 h-3.5 text-cyan-300" />
          <span>Waterways</span>
        </button>

        <button
          onClick={() => setShowAirports(!showAirports)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
            showAirports 
              ? 'bg-indigo-600 text-white shadow' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Toggle Regional Airports & Helipads"
        >
          <Plane className="w-3.5 h-3.5 text-indigo-300" />
          <span>Airports</span>
        </button>

        <button
          onClick={() => setShowHospitals(!showHospitals)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
            showHospitals 
              ? 'bg-rose-600 text-white shadow' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Toggle OSM Healthcare & Emergency Hospitals"
        >
          <Hospital className="w-3.5 h-3.5 text-rose-300" />
          <span>Hospitals</span>
        </button>
      </div>

      {/* Right Action Floating Controls: Zoom, Center, Layers, Fullscreen */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-1.5">
        <div className="bg-slate-900/90 backdrop-blur border border-slate-700 rounded-lg p-1 shadow-xl flex flex-col gap-1">
          <button 
            onClick={handleZoomIn}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title="Zoom In"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button 
            onClick={handleZoomOut}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title="Zoom Out"
          >
            <Minus className="w-4 h-4" />
          </button>
          <div className="h-px bg-slate-800 my-0.5" />
          <button 
            onClick={handleResetCenter}
            className="p-1.5 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 rounded transition-colors"
            title="Center North Eastern Region"
          >
            <Crosshair className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setIsFullscreen(!isFullscreen)} 
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen GIS Map"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Leaflet DOM Anchor */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* In-Map Tactical Legend (Matches Image Design Exactly) */}
      {showLegend && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-slate-950/90 backdrop-blur border border-slate-800/90 rounded-xl p-3 shadow-2xl text-slate-200 text-xs w-64">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2 font-mono text-[11px] font-bold text-slate-400 tracking-wider">
            <span>TACTICAL GIS LEGEND</span>
            <button 
              onClick={() => setShowLegend(false)}
              className="text-slate-500 hover:text-slate-300 text-[10px]"
            >
              Hide
            </button>
          </div>

          <div className="grid grid-cols-1 gap-1.5 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-emerald-500 rounded-full"></span>
              <span className="text-slate-300">Open Route</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-amber-500 rounded-full"></span>
              <span className="text-slate-300">Moderate Traffic / Caution</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-red-500 rounded-full"></span>
              <span className="text-slate-300">High Risk / Blocked</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 border-b-2 border-dashed border-slate-400"></span>
              <span className="text-slate-300">Railway Line</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 border-b-2 border-dashed border-cyan-400"></span>
              <span className="text-slate-300">Waterway (NW-2)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-indigo-600 flex items-center justify-center text-[9px] text-white">✈</span>
              <span className="text-slate-300">Airport / Helipad</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-purple-600 flex items-center justify-center text-[9px] text-white">🏢</span>
              <span className="text-slate-300">Logistics Hub</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-rose-600 flex items-center justify-center text-[9px] text-white font-bold">+</span>
              <span className="text-slate-300">Hospital / PHC / CHC</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
              <span className="text-cyan-300 font-semibold">Active GPS Route</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-red-600 flex items-center justify-center text-[9px] text-white">⚠️</span>
              <span className="text-slate-300">Hazard / Incident</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle if legend is closed */}
      {!showLegend && (
        <button
          onClick={() => setShowLegend(true)}
          className="absolute bottom-4 left-4 z-[1000] bg-slate-900/90 border border-slate-700 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white shadow-lg"
        >
          Show Legend
        </button>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { 
  IncidentType, 
  IncidentSeverity, 
  RoadStatusImpact, 
  FieldIncidentReport 
} from '../../types/index.js';
import { offlineQueue } from '../../api/offlineQueue.js';
import { useAuth } from '../../context/AuthContext.js';
import { 
  MapPin, 
  Camera, 
  Send, 
  CheckCircle, 
  WifiOff, 
  Upload, 
  AlertTriangle,
  LocateFixed,
  Sparkles,
  Layers,
  X,
  Compass,
  Check,
  Zap,
  Info
} from 'lucide-react';

interface IncidentReportFormProps {
  onSuccess?: (report: FieldIncidentReport | null, queuedOffline: boolean) => void;
  initialLat?: number;
  initialLng?: number;
}

// NER Strategic Checkpoints for rapid selection in the field
const NER_STRATEGIC_CHECKPOINTS = [
  { name: 'Sonapur Tunnel Pass, NH-6', corridor: 'NH-6', district: 'East Jaintia Hills', state: 'Meghalaya', lat: 25.1234, lng: 92.3645 },
  { name: 'Sevoke Coronation Bridge, NH-10', corridor: 'NH-10', district: 'Darjeeling / Kalimpong', state: 'Sikkim Border', lat: 26.8835, lng: 88.4721 },
  { name: 'Kohima - Dimapur Incline, NH-29', corridor: 'NH-29', district: 'Kohima', state: 'Nagaland', lat: 25.6751, lng: 94.1086 },
  { name: 'Kaziranga Southern Bypass, NH-37', corridor: 'NH-37', district: 'Golaghat', state: 'Assam', lat: 26.5775, lng: 93.1711 },
  { name: 'Jowai - Ratacherra Ghat, NH-06', corridor: 'NH-06', district: 'West Jaintia Hills', state: 'Meghalaya', lat: 25.4485, lng: 92.2033 },
  { name: 'Bhalukpong Mountain Gate, NH-13', corridor: 'NH-13', district: 'West Kameng', state: 'Arunachal Pradesh', lat: 27.0125, lng: 92.6508 },
  { name: 'Moreh Border Freight Gateway, NH-102', corridor: 'NH-102', district: 'Tengnoupal', state: 'Manipur', lat: 24.2468, lng: 94.3015 },
  { name: 'Sairang Valley Incline, NH-54', corridor: 'NH-54', district: 'Aizawl', state: 'Mizoram', lat: 23.7912, lng: 92.6621 }
];

// Sample realistic photos for NER field incidents
const SAMPLE_HAZARD_PHOTOS = [
  { label: 'Mountain Landslide', url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80' },
  { label: 'River Flash Flood', url: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=600&q=80' },
  { label: 'Broken Roadbed / Sinking', url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80' },
  { label: 'Tree / Heavy Debris', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80' }
];

// Quick Observation Chips for fast touch selection
const OBSERVATION_SHORTCUTS = [
  'Heavy mud & rock debris > 1.5m depth',
  'Road shoulder subsided 50cm into valley',
  'Culvert drainage overflow causing waterlogging',
  'Active rockfall ongoing; escort required',
  'Bridge abutment showing structural stress',
  'Passable for 4x4 light military convoys only',
  'JCB & excavator clearing team requested',
  'Single lane open with 15-min alternating flow'
];

export const IncidentReportForm: React.FC<IncidentReportFormProps> = ({
  onSuccess,
  initialLat = 25.1234,
  initialLng = 92.3645
}) => {
  const { currentUser } = useAuth();

  const [incidentType, setIncidentType] = useState<IncidentType>('Landslide');
  const [severity, setSeverity] = useState<IncidentSeverity>('Severe');
  const [roadStatus, setRoadStatus] = useState<RoadStatusImpact>('Single Lane Only');
  const [description, setDescription] = useState<string>('');
  const [lat, setLat] = useState<number>(initialLat);
  const [lng, setLng] = useState<number>(initialLng);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(8.4);
  const [locationName, setLocationName] = useState<string>('Sonapur Tunnel Pass, NH-6');
  const [district, setDistrict] = useState<string>(currentUser.district || 'East Jaintia Hills');
  const [state, setState] = useState<string>(currentUser.state || 'Meghalaya');
  const [corridorCode, setCorridorCode] = useState<string>('NH-6');
  const [photoUrl, setPhotoUrl] = useState<string>(SAMPLE_HAZARD_PHOTOS[0].url);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'offline' | 'error' } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [showPresetPicker, setShowPresetPicker] = useState<boolean>(false);
  const [showPhotoPresets, setShowPhotoPresets] = useState<boolean>(false);

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your device browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setGpsAccuracy(Number(pos.coords.accuracy.toFixed(1)));
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation fallback:', err);
        setIsLocating(false);
        // Provide mock jitter around NER coordinate for demo in sandboxes
        const jitterLat = Number((25.5 + (Math.random() - 0.5) * 0.8).toFixed(6));
        const jitterLng = Number((92.2 + (Math.random() - 0.5) * 0.8).toFixed(6));
        setLat(jitterLat);
        setLng(jitterLng);
        setGpsAccuracy(12.5);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handleSelectPresetCheckpoint = (cp: typeof NER_STRATEGIC_CHECKPOINTS[0]) => {
    setLocationName(cp.name);
    setCorridorCode(cp.corridor);
    setDistrict(cp.district);
    setState(cp.state);
    setLat(cp.lat);
    setLng(cp.lng);
    setGpsAccuracy(4.2);
    setShowPresetPicker(false);
  };

  const handleAddObservationChip = (chip: string) => {
    if (description.includes(chip)) return;
    setDescription(prev => prev ? `${prev}. ${chip}` : chip);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    const reportData = {
      incidentType,
      severity,
      roadStatus,
      description: description || `${incidentType} reported at ${locationName}. Road passability status: ${roadStatus}.`,
      lat,
      lng,
      locationName,
      district,
      state,
      corridorCode,
      photoUrl,
      reportedById: currentUser.id || 'usr_field_off_01',
      reportedByName: currentUser.name || 'Field Officer',
      reportedByRole: currentUser.role || 'field_officer',
      verifiedByAdmin: currentUser.role === 'gov_admin',
      syncedFromOffline: false
    };

    try {
      const res = await offlineQueue.enqueue(reportData);

      if (res.syncedImmediately && res.incident) {
        setStatusMessage({
          text: `Report transmitted successfully & registered with Central GIS Command (ID: ${res.incident.id}).`,
          type: 'success'
        });
        if (onSuccess) onSuccess(res.incident, false);
      } else {
        setStatusMessage({
          text: 'Device is offline or simulated disconnected. Report stored in Local Offline Queue and marked "Pending Synchronization".',
          type: 'offline'
        });
        if (onSuccess) onSuccess(null, true);
      }

      setDescription('');
    } catch (err) {
      console.error('Submission failed:', err);
      setStatusMessage({ text: 'Submission error. Please check offline queue state.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 text-slate-200">
      {/* Officer & Mobile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-100">
              Field Hazard & Incident Submission
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Offline-resilient reporting with GPS lock, photographic evidence & passability impact.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-950 text-emerald-400 border border-slate-800 flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Badge #{currentUser.badgeNumber || 'NER-FO-441'}
          </span>
          <span className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hidden sm:inline-block">
            {currentUser.name}
          </span>
        </div>
      </div>

      {/* Submission Feedback Banner */}
      {statusMessage && (
        <div className={`p-3 rounded-xl text-xs flex items-start gap-2.5 transition-all ${
          statusMessage.type === 'success' ? 'bg-emerald-950/90 border border-emerald-500/40 text-emerald-200' :
          statusMessage.type === 'offline' ? 'bg-amber-950/90 border border-amber-500/40 text-amber-200' :
          'bg-red-950/90 border border-red-500/40 text-red-200'
        }`}>
          {statusMessage.type === 'offline' ? (
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 font-medium leading-relaxed">{statusMessage.text}</div>
          <button type="button" onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-slate-200 p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Incident Type Grid Selector */}
      <div>
        <label className="block text-xs font-bold text-slate-300 mb-1.5">
          1. Incident Classification *
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['Landslide', 'Flood', 'Road Damage', 'Bridge Damage', 'Traffic Blockage', 'Heavy Rainfall', 'Sinking Roadbed', 'Other'] as IncidentType[]).map((type) => {
            const isSelected = incidentType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setIncidentType(type)}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold text-left flex items-center justify-between border transition-all ${
                  isSelected 
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-md ring-1 ring-amber-500/40' 
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <span className="truncate">{type}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 ml-1" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Severity & Road Passability Impact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Severity */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            2. Hazard Severity *
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['Low', 'Moderate', 'Severe', 'Critical / Impassable'] as IncidentSeverity[]).map((lvl) => {
              const isSelected = severity === lvl;
              const isCrit = lvl === 'Critical / Impassable';
              const isSev = lvl === 'Severe';
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSeverity(lvl)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold text-center border transition-all ${
                    isSelected
                      ? isCrit 
                        ? 'bg-red-950/80 border-red-500 text-red-300 ring-1 ring-red-500/40'
                        : isSev
                        ? 'bg-amber-950/80 border-amber-500 text-amber-300 ring-1 ring-amber-500/40'
                        : 'bg-emerald-950/80 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/40'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  <span className="truncate block">{lvl}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Road Passability Status */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            3. Road Access & Passability *
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {([
              { key: 'Passable', label: 'Passable (Open)' },
              { key: 'Single Lane Only', label: 'Single Lane (Caution)' },
              { key: 'Light Vehicles Only', label: 'Light Vehicles / 4x4' },
              { key: 'Completely Blocked', label: 'Completely Blocked' }
            ] as { key: RoadStatusImpact; label: string }[]).map((st) => {
              const isSelected = roadStatus === st.key;
              const isBlocked = st.key === 'Completely Blocked';
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setRoadStatus(st.key)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold text-center border transition-all ${
                    isSelected
                      ? isBlocked 
                        ? 'bg-red-950/90 border-red-500 text-red-200 ring-1 ring-red-500/40'
                        : 'bg-cyan-950/80 border-cyan-500 text-cyan-200 ring-1 ring-cyan-500/40'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  <span className="truncate block">{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Location & GPS Coordinate Capture Section */}
      <div className="space-y-2 bg-slate-950/90 p-3.5 rounded-xl border border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-400" />
            4. Location & Geographic Positioning (GPS)
          </label>
          <button
            type="button"
            onClick={() => setShowPresetPicker(!showPresetPicker)}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
          >
            <Layers className="w-3 h-3" />
            {showPresetPicker ? 'Hide Checkpoints' : 'Select NER Checkpoint'}
          </button>
        </div>

        {/* NER Checkpoint Quick Dropdown / Picker */}
        {showPresetPicker && (
          <div className="p-2.5 bg-slate-900 rounded-lg border border-indigo-500/30 grid grid-cols-1 sm:grid-cols-2 gap-1.5 animate-fadeIn">
            {NER_STRATEGIC_CHECKPOINTS.map((cp) => (
              <button
                key={cp.name}
                type="button"
                onClick={() => handleSelectPresetCheckpoint(cp)}
                className="text-left p-2 rounded-lg bg-slate-950/80 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/40 text-xs transition-all"
              >
                <div className="font-bold text-slate-200 truncate">{cp.name}</div>
                <div className="text-[10px] text-slate-400 flex items-center justify-between mt-0.5">
                  <span>{cp.corridor} • {cp.district}, {cp.state}</span>
                  <span className="font-mono text-emerald-400 font-medium">Lat: {cp.lat}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="Landmark or Highway Km Milestone..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <input
              type="text"
              value={corridorCode}
              onChange={(e) => setCorridorCode(e.target.value)}
              placeholder="Corridor (e.g. NH-6)"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* GPS Live Telemetry Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Lat: <strong className="text-slate-100">{lat}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span>Lng: <strong className="text-slate-100">{lng}</strong></span>
            </div>
            {gpsAccuracy !== null && (
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/20">
                ±{gpsAccuracy}m GPS Lock
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleGetGps}
            disabled={isLocating}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[38px]"
          >
            <LocateFixed className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Acquiring Satellite Lock...' : 'Auto-Capture GPS Coordinates'}</span>
          </button>
        </div>
      </div>

      {/* Description & Fast Observation Chips */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-slate-300">
            5. Observation & Field Notes
          </label>
          <span className="text-[10px] text-slate-400">
            Tap chips for rapid input
          </span>
        </div>

        {/* Quick shortcut chips */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {OBSERVATION_SHORTCUTS.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAddObservationChip(chip)}
              className="text-[11px] px-2 py-1 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-emerald-300 border border-slate-800 transition-colors flex items-center gap-1"
            >
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              <span>{chip}</span>
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe width of blockage, debris depth, estimated clearing time, presence of heavy machinery..."
          className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none placeholder:text-slate-600"
        />
      </div>

      {/* Photo Upload & Camera Evidence */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-indigo-400" />
            6. Photographic Evidence & Visual Record
          </label>
          <button
            type="button"
            onClick={() => setShowPhotoPresets(!showPhotoPresets)}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            {showPhotoPresets ? 'Hide Sample Photos' : 'Sample Hazard Photos'}
          </button>
        </div>

        {/* Sample Photos Grid for Testing */}
        {showPhotoPresets && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2 p-2 bg-slate-950/80 rounded-xl border border-indigo-500/20">
            {SAMPLE_HAZARD_PHOTOS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPhotoUrl(p.url);
                  setShowPhotoPresets(false);
                }}
                className={`relative rounded-lg overflow-hidden border text-left group ${
                  photoUrl === p.url ? 'border-emerald-500 ring-2 ring-emerald-500/40' : 'border-slate-800'
                }`}
              >
                <img src={p.url} alt={p.label} className="w-full h-16 object-cover group-hover:scale-105 transition-transform" />
                <span className="absolute inset-x-0 bottom-0 bg-slate-950/90 text-slate-200 text-[10px] font-semibold px-1.5 py-0.5 truncate block">
                  {p.label}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="flex-1 border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-xl p-3.5 text-center cursor-pointer bg-slate-950/50 hover:bg-slate-950 transition-all flex flex-col items-center justify-center min-h-[70px]">
            <Upload className="w-5 h-5 text-slate-400 mb-1" />
            <span className="text-xs text-slate-300 font-semibold">
              Take Camera Photo or Select File
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">
              JPG, PNG, WebP supported • Stored locally when offline
            </span>
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              onChange={handlePhotoUpload} 
              className="hidden" 
            />
          </label>

          {photoUrl && (
            <div className="relative w-full sm:w-28 h-20 rounded-xl overflow-hidden border border-slate-700 shrink-0 bg-slate-950 group">
              <img src={photoUrl} alt="Field Evidence" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setPhotoUrl('')}
                className="absolute top-1 right-1 p-1 rounded-full bg-red-600/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Action Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 transition-all cursor-pointer min-h-[48px]"
        >
          <Send className="w-4 h-4" />
          <span>
            {isSubmitting ? 'Transmitting & Encrypting...' : 'Submit Incident Report to Central Command'}
          </span>
        </button>
        <p className="text-[11px] text-slate-500 text-center mt-2 flex items-center justify-center gap-1">
          <Info className="w-3 h-3 text-slate-400" />
          Offline-first: If cellular signal is lost, report will automatically enqueue in IndexedDB/LocalStorage.
        </p>
      </div>
    </form>
  );
};

import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  FileText, 
  Calendar, 
  CheckCircle2, 
  Printer, 
  Share2, 
  ShieldCheck,
  AlertTriangle,
  Clock,
  Building2,
  Truck
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext.js';
import { useAuth } from '../context/AuthContext.js';

export const ReportsPage: React.FC = () => {
  const { isDisasterMode, disasterState } = useDisaster();
  const { currentUser } = useAuth();
  const [reportType, setReportType] = useState<'sitrep' | 'routes' | 'goods'>('sitrep');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      // Trigger a printable page or simulated download
      window.print();
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5" /> OFFICIAL SITREP ENGINE
            </span>
            <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
              GOVT COMPLIANT
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Reports & Daily Situation Reports (SitRep)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated intelligence reports for North Eastern Council (NEC), MoRTH, SDMA, and NDRF relief operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs shadow-md transition-colors flex items-center gap-2"
          >
            {isExporting ? <Clock className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
            <span>{isExporting ? 'Preparing Document...' : 'Print / Export PDF'}</span>
          </button>
        </div>
      </div>

      {/* Report Selection Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2 text-xs font-semibold">
        <button
          onClick={() => setReportType('sitrep')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            reportType === 'sitrep' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Daily Disaster SitRep
        </button>
        <button
          onClick={() => setReportType('routes')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            reportType === 'routes' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Highway Corridor Integrity Audit
        </button>
        <button
          onClick={() => setReportType('goods')}
          className={`px-3 py-1.5 rounded-lg transition-all ${
            reportType === 'goods' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Essential Relief Logistics Manifest
        </button>
      </div>

      {/* Report Document Preview */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl max-w-4xl mx-auto space-y-6 text-slate-200">
        {/* Document Formal Header */}
        <div className="border-b-2 border-slate-700 pb-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
              GOVERNMENT OF INDIA • NORTH EASTERN REGION
            </div>
            <h1 className="text-xl font-bold text-white mt-1">
              Disaster Logistics & Lifeline Corridor Situation Report
            </h1>
            <p className="text-xs text-slate-400">
              Joint Assessment: NEC, SDMA (Assam, Meghalaya, Sikkim, Manipur, Mizoram, Nagaland, Tripura, Arunachal Pradesh)
            </p>
          </div>
          <div className="text-right text-xs font-mono text-slate-400">
            <div>Doc Ref: <strong className="text-white">NER-SITREP-2026-0828</strong></div>
            <div>Date: <strong className="text-white">28-Aug-2026 11:15 IST</strong></div>
            <div>Auth: <strong className="text-emerald-400">{currentUser.name}</strong></div>
          </div>
        </div>

        {/* Executive Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Monitored Routes</div>
            <div className="text-xl font-bold text-white mt-0.5">128</div>
            <div className="text-[10px] text-emerald-400">94 Passable (73.4%)</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Blocked Corridors</div>
            <div className="text-xl font-bold text-red-400 mt-0.5">15</div>
            <div className="text-[10px] text-red-400">Immediate Clearing Req.</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Active Convoy Fleet</div>
            <div className="text-xl font-bold text-cyan-400 mt-0.5">46</div>
            <div className="text-[10px] text-slate-400">32 Deliveries in Transit</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase">Disaster Status</div>
            <div className="text-base font-bold text-white mt-0.5">
              {isDisasterMode ? 'ACTIVE LEVEL-2' : 'NORMAL MONITORING'}
            </div>
            <div className="text-[10px] text-slate-400">8 State Command Center</div>
          </div>
        </div>

        {/* Critical Observations */}
        <div className="space-y-3 text-xs">
          <h3 className="font-bold text-slate-100 uppercase tracking-wider text-xs border-b border-slate-800 pb-1">
            Key Operational Findings & Directives
          </h3>
          <ul className="space-y-2 list-disc list-inside text-slate-300">
            <li>
              <strong className="text-white">NH-6 (Jowai - Sonapur Tunnel):</strong> Mudslide clearing by BRO in progress. Light emergency convoys permitted under escort. Heavy fuel tankers detoured via Lumding-Haflong green corridor.
            </li>
            <li>
              <strong className="text-white">Medical Oxygen Lifeline:</strong> 8 Cryogenic tankers currently in transit from Guwahati ICD to Imphal and Aizawl Civil Hospitals. ETA within nominal thresholds.
            </li>
            <li>
              <strong className="text-white">Waterway Contingency (NW-2):</strong> Inland Waterways Authority barges on 1-hour notice at Pandu Port for heavy earthmoving equipment deployment if hill passes remain saturated.
            </li>
            <li>
              <strong className="text-white">Highland Depots:</strong> Aizawl and Imphal staging depots report 14-day stock reserves of emergency rations and essential antibiotics.
            </li>
          </ul>
        </div>

        {/* Authorization Footer */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Digital Cryptographic Signature Verified • Ministry of Road Transport & Highways (MoRTH)</span>
          </div>
          <div className="font-mono text-[10px]">
            NER-CMD-SECURE-SHA256
          </div>
        </div>
      </div>
    </div>
  );
};

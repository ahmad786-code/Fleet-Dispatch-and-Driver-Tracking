import { useState } from 'react';
import { LoadState, AuditLogEntry, LoadStatus } from '../types';
import RouteMap from './RouteMap';
import { 
  ShieldAlert, Clock, AlertTriangle, CheckCircle2, User, Phone, 
  MapPin, Bell, Send, Database, Share2, FileDown, Check,
  MessageSquare, Layers, Wifi, ExternalLink, HelpCircle
} from 'lucide-react';

interface DispatchViewProps {
  load: LoadState;
  auditLogs: AuditLogEntry[];
  onToggleBrokerNotification: () => void;
  onSendSystemMessage: (text: string) => void;
  onResetLoad: () => void;
}

export default function DispatchView({ 
  load, auditLogs, onToggleBrokerNotification, onSendSystemMessage, onResetLoad 
}: DispatchViewProps) {
  const [dispatchMessage, setDispatchMessage] = useState("");
  const [exportSuccess, setExportSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'docs'>('details');

  // Calculate ETA Status
  const isDelayed = load.etaDeltaMinutes > 0;
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchMessage.trim()) return;
    onSendSystemMessage(dispatchMessage.trim());
    setDispatchMessage("");
  };

  const triggerExport = () => {
    setExportSuccess(true);
    
    // Generate JSON string of the state
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ load, auditLogs }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `dispatch_record_${load.loadId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setTimeout(() => {
      setExportSuccess(false);
    }, 2500);
  };

  return (
    <div className="p-4 space-y-4 max-w-7xl mx-auto">
      {/* Control Room Top Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {/* Status Card */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${
            load.status === 'Empty' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-sky-50 text-sky-600 border border-sky-100'
          }`}>
            <Clock size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">LOAD STATUS</span>
            <span className="text-xs font-bold text-slate-800 font-display">
              {load.status === 'Pickup' && '📦 Pending Pickup'}
              {load.status === 'Loaded' && '🚚 Cargo Loaded'}
              {load.status === 'En Route' && '🛣️ Transit Active'}
              {load.status === 'Delivered' && '🏁 Arrived at CSX'}
              {load.status === 'Empty' && '✨ Trailer Empty'}
            </span>
          </div>
        </div>

        {/* ETA Integrity Card */}
        <div className={`bg-white p-3.5 rounded-xl border shadow-xs flex items-center gap-3 ${
          isDelayed ? 'border-rose-200 bg-rose-50/10' : 'border-slate-200'
        }`}>
          <div className={`p-2.5 rounded-lg ${
            isDelayed ? 'bg-rose-50 text-rose-600 border border-rose-100 animate-pulse' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
          }`}>
            <AlertTriangle size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">ETA INTEGRITY</span>
            <span className={`text-xs font-bold font-display ${isDelayed ? 'text-rose-600' : 'text-emerald-600'}`}>
              {isDelayed ? `DELAYED BY ${load.etaDeltaMinutes}M` : 'ON SCHEDULE (0M DELAY)'}
            </span>
          </div>
        </div>

        {/* POD Documents Card */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${
            load.podCaptured ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
          }`}>
            <CheckCircle2 size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">POD DOCUMENTATION</span>
            <span className="text-xs font-bold text-slate-800 font-display">
              {load.podCaptured ? '✅ Secured & Verified' : '⏳ Awaiting Drop-off'}
            </span>
          </div>
        </div>

        {/* Active Communications Card */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${
            load.brokerNotified ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-slate-50 text-slate-400 border border-slate-100'
          }`}>
            <Bell size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">BROKER CHANNEL</span>
            <span className="text-xs font-bold text-slate-800 font-display">
              {load.brokerNotified ? `🔔 Broadcast via ${load.brokerNotificationMethod}` : '🔕 Muted / Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* COLUMN 1: Active Load Record Details & ELD Integration Panel (4 Cols) */}
        <div className="lg:col-span-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Active Load Record Box */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-slate-900 text-white p-3 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                  <h3 className="font-display font-bold text-xs tracking-tight">Active Load Record</h3>
                </div>
                <span className="font-mono text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded uppercase font-bold">
                  {load.loadId}
                </span>
              </div>

              <div className="p-3.5 space-y-3.5">
                {/* Meta details */}
                <div className="grid grid-cols-2 gap-3 text-xs border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Primary Driver</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <User size={12} className="text-slate-400" />
                      {load.driverName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Broker Agency</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block truncate">
                      {load.brokerName}
                    </span>
                  </div>
                </div>

                {/* Transit Details */}
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">A</div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block leading-none">Origin Port Loading</span>
                      <span className="text-slate-700 font-medium leading-tight text-[11px] block mt-0.5">{load.origin}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-rose-600 shrink-0">B</div>
                    <div>
                      <span className="text-[10px] text-rose-500 font-semibold uppercase block leading-none">Receiver Yard Dropoff</span>
                      <span className="text-slate-700 font-medium leading-tight text-[11px] block mt-0.5">{load.destination}</span>
                    </div>
                  </div>
                </div>

                {/* Truck Equipment */}
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 text-[11px] grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[10px] text-slate-400 block">TRACTOR ID</span>
                    <span className="font-mono font-bold text-slate-700">{load.truckNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">TRAILER DESIGNATION</span>
                    <span className="font-mono font-bold text-slate-700 truncate block">{load.trailerNumber}</span>
                  </div>
                </div>

                {/* Real-time ETA Tracker details */}
                <div className="border-t border-slate-100 pt-3 space-y-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-medium">Original Contract ETA:</span>
                    <span className="font-mono font-semibold text-slate-600">{load.originalEta}</span>
                  </div>
                  
                  <div className="flex justify-between text-xs items-center">
                    <span className="text-slate-400 font-medium">Estimated Live ETA:</span>
                    <span className={`font-mono font-bold text-sm ${isDelayed ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {load.currentEta}
                    </span>
                  </div>

                  {isDelayed && (
                    <div className="p-2.5 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-2">
                      <ShieldAlert className="text-rose-600 shrink-0 mt-0.5" size={14} />
                      <div className="text-[11px] text-rose-900 leading-tight">
                        <span className="font-bold">ETA Drift Registered!</span>
                        <p className="mt-0.5">Delay Reason: "{load.delayReason || 'No details provided'}"</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Broker Messaging Channel */}
                <div className="bg-indigo-50/40 border border-indigo-100/60 rounded-xl p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-indigo-900 uppercase">Automatic Broker Push</span>
                    <span className="text-[9px] font-mono bg-indigo-100 text-indigo-700 px-1 rounded">Active</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-tight">
                    Automatically trigger SMS or WhatsApp alerts to the broker upon any delay or milestone change.
                  </p>
                  
                  <div className="flex items-center justify-between pt-1">
                    <label htmlFor="broker-notify-toggle" className="text-xs text-slate-700 font-medium">Broadcast alerts:</label>
                    <button
                      type="button"
                      id="broker-notify-toggle"
                      onClick={onToggleBrokerNotification}
                      className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                        load.brokerNotified ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                    >
                      <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                        load.brokerNotified ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Integrations & ELD Panel (Static info for context) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-3.5 space-y-3.5">
            <div className="flex justify-between items-center">
              <h4 className="font-display font-semibold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Layers size={13} className="text-slate-500" />
                <span>Integrations Gateway</span>
              </h4>
              <span className="text-[9px] text-emerald-600 font-mono flex items-center gap-1 font-bold">
                <Wifi size={10} className="animate-pulse" />
                Connected
              </span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between border-b border-slate-50 pb-1">
                <span className="text-slate-400">Samsara ELD Sync</span>
                <span className="font-mono bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded text-[9px]">ACTIVE</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-50 pb-1">
                <span className="text-slate-400">McLeod TMS API</span>
                <span className="font-mono bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded text-[9px]">SECURED</span>
              </div>
              <div className="flex items-center justify-between pb-1">
                <span className="text-slate-400">Project44 Real-Time Visibility</span>
                <span className="font-mono bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.2 rounded text-[9px]">IDLE</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-slate-100">
              <button
                type="button"
                id="export-data-btn"
                onClick={triggerExport}
                className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1"
              >
                {exportSuccess ? <Check size={12} className="text-emerald-600" /> : <FileDown size={12} />}
                <span>{exportSuccess ? 'Exported!' : 'Export JSON'}</span>
              </button>
              
              <button
                type="button"
                id="reset-demo-btn"
                onClick={onResetLoad}
                className="py-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold transition-all border border-rose-100 text-center"
                title="Reset the demo load to its initial state"
              >
                Reset Demo Load
              </button>
            </div>
          </div>
        </div>

        {/* COLUMN 2: Central Tracking map and Document Viewer (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Live Route Telemetry Map */}
          <div className="h-[320px]">
            <RouteMap 
              currentStatus={load.status} 
              milesCompleted={
                load.status === 'Pickup' ? 0 :
                load.status === 'Loaded' ? 30 :
                load.status === 'En Route' ? 345 : // Mid way point
                660
              }
              milesTotal={load.milesTotal}
            />
          </div>

          {/* Document Viewer (POD View) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="bg-slate-900 text-white p-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileDown size={15} className="text-emerald-400" />
                <h3 className="font-display font-bold text-xs tracking-tight">Secured Documents & POD</h3>
              </div>
              {load.podCaptured && (
                <span className="text-[9px] font-mono bg-emerald-500 text-white px-2 py-0.5 rounded-full uppercase font-bold animate-pulse-subtle">
                  Verified Capture
                </span>
              )}
            </div>

            <div className="p-4 flex flex-col justify-center min-h-[190px] text-center">
              {load.podCaptured ? (
                <div className="space-y-4">
                  {/* POD Render Box */}
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 text-left relative overflow-hidden">
                    {/* Simulated receipt stamp banner */}
                    <div className="absolute top-2 right-2 border-2 border-dashed border-emerald-500 text-emerald-500 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded rotate-12 transform">
                      APPROVED
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-slate-800 font-display font-bold text-xs">
                        <FileDown size={14} className="text-emerald-600" />
                        <span>PROOF OF DELIVERY (POD-{load.loadId})</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                        <div>
                          <span className="block font-medium">RECEIVER CLERK:</span>
                          <span className="font-bold text-slate-800">{load.signatureName}</span>
                        </div>
                        <div>
                          <span className="block font-medium">TIMESTAMP:</span>
                          <span className="font-mono text-slate-800">{load.podTimestamp}</span>
                        </div>
                      </div>

                      {/* Display the signature */}
                      <div className="pt-2 border-t border-slate-100 flex flex-col items-center">
                        <span className="text-[8px] text-slate-400 block w-full text-left font-mono mb-1">RECEIVER SIGN-OFF RECORD:</span>
                        <div className="bg-white border border-slate-200 rounded-lg p-2 w-full h-20 flex items-center justify-center relative">
                          {load.signatureImage ? (
                            <img 
                              src={load.signatureImage} 
                              alt="Receiver Signature" 
                              className="max-h-full max-w-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="text-[10px] text-slate-300 italic">Signed electronically via screen touch</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="export-pod-record-btn"
                    onClick={() => alert(`Exporting signed POD document package for Load ${load.loadId} to carrier portal.`)}
                    className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors shadow-xs w-full flex items-center justify-center gap-1.5 uppercase tracking-wide"
                  >
                    <ExternalLink size={12} />
                    <span>One-Click Export to Broker Portal</span>
                  </button>
                </div>
              ) : (
                <div className="text-slate-400 py-6 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                    <FileDown size={22} />
                  </div>
                  <p className="text-xs font-semibold text-slate-600">Proof of Delivery (POD) Pending</p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    The document viewport is currently empty. Once the driver triggers a "Delivered" state and attaches receiver signature on the mobile app, the digitized record will automatically sync here instantly.
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* COLUMN 3: Audit Log Feed & Timeline & Dispatch Comms (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Timeline & Dispatch Comms Panel */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-full max-h-[530px] overflow-hidden justify-between">
            
            {/* Header with tabs */}
            <div>
              <div className="bg-slate-900 text-white p-3 border-b border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-xs tracking-tight">Active Operations Log</h3>
                  <span className="text-[9px] font-mono text-sky-400 bg-sky-950 px-1.5 py-0.5 rounded border border-sky-900/30">
                    REAL-TIME
                  </span>
                </div>
              </div>

              {/* Subtabs */}
              <div className="flex border-b border-slate-100 text-xs">
                <button
                  type="button"
                  id="tab-timeline-btn"
                  onClick={() => setActiveTab('timeline')}
                  className={`flex-1 text-center py-2 font-semibold ${activeTab === 'timeline' ? 'border-b-2 border-sky-500 text-sky-600' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Audit Timeline
                </button>
                <button
                  type="button"
                  id="tab-details-btn"
                  onClick={() => setActiveTab('details')}
                  className={`flex-1 text-center py-2 font-semibold ${activeTab === 'details' ? 'border-b-2 border-sky-500 text-sky-600' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Message Console
                </button>
              </div>
            </div>

            {/* Scrollable Timeline Tab Content */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3.5 max-h-[340px]">
              {activeTab === 'timeline' ? (
                <div className="space-y-3">
                  {auditLogs.slice().reverse().map((entry, idx) => (
                    <div key={entry.id} className="relative pl-4 flex flex-col group">
                      {/* Left timeline connector bar */}
                      {idx < auditLogs.length - 1 && (
                        <div className="absolute left-[5px] top-[14px] bottom-[-20px] w-[1px] bg-slate-200" />
                      )}

                      {/* Log Dot status indicator color */}
                      <div className={`absolute left-[1px] top-[4px] w-2.5 h-2.5 rounded-full border-2 border-white ${
                        entry.type === 'system' ? 'bg-slate-400' :
                        entry.type === 'driver' ? 'bg-sky-500' :
                        entry.type === 'dispatch' ? 'bg-indigo-500' :
                        'bg-amber-500'
                      }`} />

                      <div className="space-y-0.5">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className={`font-mono uppercase font-bold tracking-wider ${
                            entry.type === 'system' ? 'text-slate-400' :
                            entry.type === 'driver' ? 'text-sky-600' :
                            entry.type === 'dispatch' ? 'text-indigo-600' :
                            'text-amber-600'
                          }`}>
                            {entry.type} · {entry.status}
                          </span>
                          <span className="text-slate-400 font-mono font-medium">{entry.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 leading-tight font-medium">{entry.message}</p>
                        {entry.location && (
                          <span className="text-[9px] text-slate-400 italic block mt-0.5">
                            📍 {entry.location}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Chat console view */
                <div className="space-y-2.5 flex flex-col h-full min-h-[160px]">
                  <p className="text-[10px] text-slate-400 font-medium">
                    Send instructions or load parameters directly to the driver's screen:
                  </p>
                  
                  {/* Messages Bubble Sim */}
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 flex-1 space-y-2 max-h-[160px] overflow-y-auto">
                    {auditLogs.filter(e => e.type === 'dispatch').length === 0 ? (
                      <div className="text-[10px] text-slate-400 italic text-center py-4">No instructions sent yet. Use input below.</div>
                    ) : (
                      auditLogs.filter(e => e.type === 'dispatch').map(msg => (
                        <div key={msg.id} className="text-[11px] bg-indigo-50 border border-indigo-100/60 p-1.5 rounded-lg text-indigo-900">
                          <div className="flex justify-between text-[8px] text-indigo-400 mb-0.5 font-bold">
                            <span>DISPATCH MSG</span>
                            <span>{msg.timestamp}</span>
                          </div>
                          <p>{msg.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Live Message Form in footer */}
            <div className="bg-slate-50 p-2.5 border-t border-slate-100">
              <form onSubmit={handleSendMessage} className="flex gap-1.5">
                <input
                  type="text"
                  id="dispatch-msg-input"
                  value={dispatchMessage}
                  onChange={(e) => setDispatchMessage(e.target.value)}
                  placeholder="Ping driver..."
                  className="flex-1 text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden bg-white"
                />
                <button
                  type="submit"
                  id="dispatch-msg-send-btn"
                  className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shrink-0 flex items-center justify-center"
                >
                  <Send size={13} />
                </button>
              </form>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

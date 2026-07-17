import { useState, useEffect } from 'react';
import { LoadState, LoadStatus, AuditLogEntry } from '../types';
import SignaturePad from './SignaturePad';
import { 
  Truck, MapPin, Clock, ShieldAlert, CheckCircle2, 
  Camera, FileText, Smartphone, RefreshCw, Send, Plus, Minus, UserCheck
} from 'lucide-react';

interface DriverViewProps {
  load: LoadState;
  onUpdateStatus: (nextStatus: LoadStatus, message: string, location: string) => void;
  onUpdateEta: (deltaMinutes: number, reason: string) => void;
  onCapturePod: (signatureName: string, signatureImage: string, podImage: string) => void;
}

export default function DriverView({ load, onUpdateStatus, onUpdateEta, onCapturePod }: DriverViewProps) {
  const [etaDelta, setEtaDelta] = useState<number>(load.etaDeltaMinutes);
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [receiverName, setReceiverName] = useState<string>("");
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState<boolean>(false);
  const [scanning, setScanning] = useState<boolean>(false);
  const [scanComplete, setScanComplete] = useState<boolean>(false);
  const [systemTime, setSystemTime] = useState<string>("");

  useEffect(() => {
    // Standard system clock for the mobile UI bar
    const updateTime = () => {
      const now = new Date();
      setSystemTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Preset delays for quick reporting
  const delayPresets = [
    { label: "+15m Traffic", value: 15, reason: "Heavy Highway Traffic" },
    { label: "+30m Accident", value: 30, reason: "Accident Blockage" },
    { label: "+1h DOT Inspection", value: 60, reason: "DOT Port/State Weigh Station Inspection" },
    { label: "+2h Weather", value: 120, reason: "Severe Storm/Heavy Rain Delay" }
  ];

  // Map state status to the next logical status in sequence
  const getNextStatusInfo = (current: LoadStatus) => {
    switch (current) {
      case 'Pickup':
        return { 
          next: 'Loaded' as LoadStatus, 
          action: 'Cargo Loaded & Sealed', 
          message: 'Departing origin yard after successful cargo load.',
          location: 'Port of Miami Yard'
        };
      case 'Loaded':
        return { 
          next: 'En Route' as LoadStatus, 
          action: 'Commence Highway Route', 
          message: 'Entering I-95 Northbound. Transiting to Atlanta destination.',
          location: 'I-95 North, Broward County'
        };
      case 'En Route':
        return { 
          next: 'Delivered' as LoadStatus, 
          action: 'Arrive at Atlanta Receiver', 
          message: 'Arrived at destination gate. Preparing for cargo discharge.',
          location: 'CSX Logistics Yard, Atlanta, GA'
        };
      case 'Delivered':
        return { 
          next: 'Empty' as LoadStatus, 
          action: 'Discharge Complete (Trailer Empty)', 
          message: 'All cargo discharged. Receiver signed. Yard empty checkout complete.',
          location: 'Atlanta Receiver Gates'
        };
      case 'Empty':
        return null;
    }
  };

  const nextStatusInfo = getNextStatusInfo(load.status);

  // Handle status update button click
  const handleStatusClick = () => {
    if (!nextStatusInfo) return;

    if (load.status === 'En Route' && !load.podCaptured) {
      // Prompt driver to complete POD on arrival
      onUpdateStatus(nextStatusInfo.next, nextStatusInfo.message, nextStatusInfo.location);
      return;
    }

    onUpdateStatus(nextStatusInfo.next, nextStatusInfo.message, nextStatusInfo.location);
  };

  // Quick delta button increment
  const adjustEta = (amount: number, reason: string) => {
    const nextDelta = Math.max(-30, etaDelta + amount);
    setEtaDelta(nextDelta);
    setSelectedReason(reason);
  };

  // Submit ETA changes to dispatch
  const handleSubmitEta = () => {
    onUpdateEta(etaDelta, selectedReason || "Route Adjustment");
  };

  // Simulate scanning of POD Document
  const triggerScan = () => {
    setShowScanner(true);
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanComplete(true);
    }, 1500); // 1.5s simulated scan
  };

  // Save the full POD package (signature image + details)
  const handleSavePod = () => {
    if (!signatureData || !receiverName) return;

    // Create a mock POD scan with signature embedded
    const mockPodImage = `MOCK_POD_SCAN_DATA_URL`;
    
    onCapturePod(receiverName, signatureData, mockPodImage);
    
    // Reset scanner modal state
    setShowScanner(false);
    setScanComplete(false);
    setReceiverName("");
    setSignatureData(null);
  };

  return (
    <div className="flex flex-col items-center justify-center py-4 bg-slate-100/60 min-h-[calc(100vh-80px)]">
      {/* Immersive Smartphone Chassis */}
      <div className="w-full max-w-[380px] bg-slate-950 rounded-[40px] p-3 shadow-2xl border-4 border-slate-800 flex flex-col overflow-hidden relative">
        {/* Speaker and Camera notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-4 bg-slate-950 rounded-full z-30 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-800 rounded-full mr-2"></div>
          <div className="w-2 h-2 bg-slate-900 rounded-full"></div>
        </div>

        {/* Mobile Viewport Screen */}
        <div className="bg-slate-50 w-full rounded-[30px] overflow-hidden flex flex-col text-slate-800 min-h-[640px] select-none border border-slate-900/40 relative">
          
          {/* iOS-Style Status Bar */}
          <div className="bg-slate-900 text-white px-5 pt-4 pb-2 flex justify-between items-center text-xs font-medium z-10">
            <span>{systemTime || "11:32 AM"}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold tracking-widest text-emerald-400">5G</span>
              {/* Battery */}
              <div className="w-5 h-2.5 border border-white/60 rounded-sm p-[1px] flex items-center">
                <div className="h-full w-4 bg-emerald-400 rounded-2xs"></div>
              </div>
            </div>
          </div>

          {/* App Header */}
          <div className="bg-slate-900 text-white px-4 py-3 flex justify-between items-center border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="bg-sky-500/20 text-sky-400 p-1.5 rounded-lg border border-sky-500/10">
                <Truck size={16} className="transform -scale-x-100" />
              </div>
              <div>
                <h1 className="font-display font-semibold text-xs tracking-tight text-white leading-tight">Driver Dispatch Link</h1>
                <span className="text-[9px] text-sky-400 font-mono tracking-widest uppercase">Operator Connected</span>
              </div>
            </div>
            <span className="text-[9px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded uppercase">
              Online
            </span>
          </div>

          {/* Active Status Ribbon */}
          <div className="bg-sky-50 border-b border-sky-100 px-4 py-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 font-medium">
              <Clock size={13} className="text-sky-500" />
              <span>Current Status:</span>
            </div>
            <span className={`font-semibold px-2 py-0.5 rounded-full text-[11px] uppercase ${
              load.status === 'Pickup' ? 'bg-amber-100 text-amber-800' :
              load.status === 'Loaded' ? 'bg-indigo-100 text-indigo-800' :
              load.status === 'En Route' ? 'bg-sky-100 text-sky-800' :
              load.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
              'bg-slate-100 text-slate-800'
            }`}>
              {load.status === 'En Route' ? '🛣️ En Route' : load.status}
            </span>
          </div>

          {/* Main Mobile App Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[480px]">
            
            {/* CARD 1: Load Metadata */}
            <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200">
              <div className="flex justify-between items-center mb-2 border-b border-slate-100 pb-1.5">
                <span className="text-[10px] font-mono text-slate-400">Load Tracker</span>
                <span className="text-xs font-bold text-slate-900 font-mono">{load.loadId}</span>
              </div>
              
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">BROKER CONTRACT</span>
                  <span className="font-semibold text-slate-800">{load.brokerName}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">TRUCK</span>
                    <span className="font-mono font-medium text-slate-700">{load.truckNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">TRAILER (REEFER)</span>
                    <span className="font-mono font-medium text-slate-700">{load.trailerNumber}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-start gap-1.5">
                    <MapPin size={13} className="text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[9px] text-slate-400 font-semibold block uppercase">Origin Terminal</span>
                      <p className="text-slate-700 text-[11px] leading-tight font-medium">{load.origin}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <MapPin size={13} className="text-rose-500 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[9px] text-rose-500 font-semibold block uppercase">Receiver Yard</span>
                      <p className="text-slate-700 text-[11px] leading-tight font-medium">{load.destination}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 2: Interactive Status Button Flow */}
            <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Tactile Dispatch Steps</h3>
              
              {/* Sequential Steps Indicator */}
              <div className="flex justify-between items-center mb-4 px-2">
                {(['Pickup', 'Loaded', 'En Route', 'Delivered', 'Empty'] as LoadStatus[]).map((step, idx) => {
                  const statusOrder = ['Pickup', 'Loaded', 'En Route', 'Delivered', 'Empty'];
                  const curIdx = statusOrder.indexOf(load.status);
                  const isPast = idx < curIdx;
                  const isCurrent = idx === curIdx;

                  return (
                    <div key={step} className="flex flex-col items-center flex-1 relative">
                      {/* Progress line connector */}
                      {idx > 0 && (
                        <div className={`absolute right-[50%] top-2.5 -translate-y-1/2 w-full h-[2px] -z-10 ${
                          idx <= curIdx ? 'bg-sky-500' : 'bg-slate-200'
                        }`} />
                      )}
                      
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isPast ? 'bg-emerald-500 text-white' :
                        isCurrent ? 'bg-sky-500 text-white ring-4 ring-sky-100 animate-pulse-subtle' :
                        'bg-slate-200 text-slate-500'
                      }`}>
                        {isPast ? "✓" : idx + 1}
                      </div>
                      <span className="text-[8px] font-medium text-slate-400 mt-1 uppercase text-center truncate w-full">
                        {step === 'En Route' ? 'Route' : step}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* ACTION BUTTON */}
              {nextStatusInfo ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500 leading-tight">
                    Confirm complete and synchronize live to Dispatch Control.
                  </p>
                  <button
                    type="button"
                    id="mobile-status-btn"
                    onClick={handleStatusClick}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold text-white shadow-md active:scale-98 active:shadow-inner transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider ${
                      load.status === 'Pickup' ? 'bg-indigo-600 hover:bg-indigo-700' :
                      load.status === 'Loaded' ? 'bg-sky-600 hover:bg-sky-700' :
                      load.status === 'En Route' ? 'bg-amber-600 hover:bg-amber-700' :
                      'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <span>{nextStatusInfo.action}</span>
                    <Send size={12} />
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-500 shrink-0" size={16} />
                  <div className="text-xs">
                    <span className="font-bold text-emerald-900 block leading-tight">All Tasks Completed</span>
                    <span className="text-emerald-700 text-[10px]">Awaiting next dispatcher assignment.</span>
                  </div>
                </div>
              )}
            </div>

            {/* CARD 3: Mid-Route ETA Adjuster */}
            {load.status !== 'Empty' && (
              <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200 space-y-2.5">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Delay & ETA Control</h3>
                  {etaDelta > 0 && (
                    <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.2 rounded-full font-mono">
                      +{etaDelta} Mins
                    </span>
                  )}
                </div>

                {/* Simulated Delay Presets */}
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {delayPresets.map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      id={`preset-delay-${preset.value}`}
                      onClick={() => adjustEta(preset.value, preset.reason)}
                      className="border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 px-2 py-1 rounded text-slate-600 transition-all font-medium text-[10px] text-center"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Custom Adjuster Controls */}
                <div className="flex items-center justify-between border border-slate-100 rounded-lg p-1.5 bg-slate-50/50">
                  <button
                    type="button"
                    id="eta-decrement"
                    onClick={() => setEtaDelta(Math.max(-30, etaDelta - 5))}
                    className="p-1 rounded-full hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 block font-medium">ETA OFFSET</span>
                    <span className={`font-mono font-bold text-xs ${etaDelta > 0 ? 'text-rose-600' : etaDelta < 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                      {etaDelta === 0 ? 'On Time' : etaDelta > 0 ? `+${etaDelta} mins` : `${etaDelta} mins`}
                    </span>
                  </div>
                  <button
                    type="button"
                    id="eta-increment"
                    onClick={() => setEtaDelta(etaDelta + 5)}
                    className="p-1 rounded-full hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Reason Input */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Delay Reason Note</label>
                  <input
                    type="text"
                    id="eta-reason-input"
                    value={selectedReason}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    placeholder="Specify delay reason..."
                    className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden focus:border-sky-500 bg-slate-50"
                  />
                </div>

                <button
                  type="button"
                  id="submit-eta-btn"
                  onClick={handleSubmitEta}
                  className="w-full py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-medium text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm"
                >
                  <span>Sync Updated ETA</span>
                </button>
              </div>
            )}

            {/* CARD 4: POD Area Trigger */}
            {load.status === 'Delivered' && (
              <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 space-y-2.5">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Receiver Sign-off Needed</h3>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 border border-emerald-200 px-1.5 py-0.2 rounded-full font-mono">
                    POD Pending
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-600 leading-tight">
                  Receiver must sign name and secure document scanner snapshot to unlock checkout.
                </p>

                {load.podCaptured ? (
                  <div className="bg-white border border-emerald-200 p-2 rounded-lg flex items-center gap-2">
                    <CheckCircle2 className="text-emerald-500 shrink-0" size={16} />
                    <div className="text-[11px]">
                      <span className="font-bold text-slate-800 block">POD Attached successfully!</span>
                      <span className="text-slate-500 text-[10px]">Signed by: {load.signatureName}</span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    id="driver-pod-snap-btn"
                    onClick={triggerScan}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider animate-pulse-subtle"
                  >
                    <Camera size={14} />
                    <span>Snap POD & Sign</span>
                  </button>
                )}
              </div>
            )}

          </div>

          {/* Mobile Footer Area */}
          <div className="bg-slate-900 text-slate-500 px-4 py-2 flex items-center justify-center border-t border-slate-800 text-[9px] font-mono">
            <span>DEVICE ID: {load.truckNumber}-MOBILE-GPS</span>
          </div>
        </div>
      </div>

      {/* Simulated Scanner / Signature Modal Overlay */}
      {showScanner && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Camera className="text-sky-400" size={18} />
                <h3 className="font-display font-semibold text-sm">POD Capture Station</h3>
              </div>
              <button
                type="button"
                id="close-scanner-btn"
                onClick={() => setShowScanner(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded"
              >
                Cancel
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4 overflow-y-auto">
              
              {/* Camera scanner view simulator */}
              {scanning ? (
                <div className="h-44 bg-slate-950 rounded-lg flex flex-col items-center justify-center text-white relative overflow-hidden">
                  <div className="absolute inset-x-0 h-[2px] bg-sky-500 shadow-md shadow-sky-500 top-1/2 animate-bounce"></div>
                  <RefreshCw className="animate-spin text-sky-400 mb-2" size={24} />
                  <span className="text-xs font-mono tracking-widest text-slate-300">AUTO-ALIGNING LENS...</span>
                </div>
              ) : scanComplete ? (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg text-center flex flex-col items-center justify-center gap-1">
                    <FileText className="text-emerald-500 mb-1" size={24} />
                    <span className="text-xs font-bold text-slate-800">Bill of Lading Document Scanned</span>
                    <span className="text-[10px] text-emerald-700">Digital OCR reading complete: Standard 53' Reefer Form</span>
                  </div>

                  {/* Sign-off Fields */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                        <UserCheck size={12} />
                        <span>Receiver Print Name</span>
                      </label>
                      <input
                        type="text"
                        id="receiver-name-input"
                        value={receiverName}
                        onChange={(e) => setReceiverName(e.target.value)}
                        placeholder="e.g. Alice Jenkins"
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-hidden focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Receiver Digital Signature</label>
                      <SignaturePad 
                        onSave={(dataUrl) => setSignatureData(dataUrl)} 
                        onClear={() => setSignatureData(null)}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 space-y-3">
                  <p className="text-xs text-slate-500">
                    Step 1: Place the Bill of Lading (BOL) document on a flat surface in daylight. Align within grid bounds.
                  </p>
                  <button
                    type="button"
                    id="trigger-scan-btn"
                    onClick={triggerScan}
                    className="py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2 mx-auto"
                  >
                    <Camera size={16} />
                    <span>Scan Document with Camera</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {scanComplete && (
              <div className="bg-slate-50 p-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  id="save-pod-btn"
                  disabled={!receiverName || !signatureData}
                  onClick={handleSavePod}
                  className={`px-4 py-2 text-xs font-bold rounded-lg text-white transition-all shadow-md flex items-center gap-1.5 ${
                    receiverName && signatureData 
                      ? 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer' 
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 size={14} />
                  <span>Attach & Close</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

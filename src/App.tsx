import { useState, useEffect } from 'react';
import { LoadState, LoadStatus, AuditLogEntry } from './types';
import { INITIAL_LOAD, INITIAL_AUDIT_LOGS } from './data';
import DriverView from './components/DriverView';
import DispatchView from './components/DispatchView';
import { 
  Truck, Layout, Smartphone, Layers, ShieldAlert, CheckCircle, 
  HelpCircle, RefreshCw, Star, Info
} from 'lucide-react';

export default function App() {
  const [load, setLoad] = useState<LoadState>(INITIAL_LOAD);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [activeTab, setActiveTab] = useState<'demo' | 'driver' | 'dispatch'>('demo');
  const [showDemoIntro, setShowDemoIntro] = useState<boolean>(true);

  // Helper to format live system time
  const getFormattedTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper to calculate offset-time string based on standard 02:30 PM base
  const calculateEta = (minutesDelta: number): string => {
    if (minutesDelta === 0) return "Tomorrow, 02:30 PM";
    
    const baseHour = 14; // 2 PM
    const baseMinute = 30; // 30 minutes
    
    let totalMinutes = baseHour * 60 + baseMinute + minutesDelta;
    let newHour = Math.floor(totalMinutes / 60) % 24;
    let newMinute = totalMinutes % 60;
    
    const ampm = newHour >= 12 ? 'PM' : 'AM';
    const displayHour = newHour % 12 === 0 ? 12 : newHour % 12;
    const displayMinute = newMinute < 10 ? `0${newMinute}` : newMinute;
    
    return `Tomorrow, ${displayHour}:${displayMinute} ${ampm}`;
  };

  // State Mutator: Status Update
  const handleUpdateStatus = (nextStatus: LoadStatus, message: string, location: string) => {
    // Determine milestone completed miles
    let milesCompleted = 0;
    switch (nextStatus) {
      case 'Pickup': milesCompleted = 0; break;
      case 'Loaded': milesCompleted = 30; break;
      case 'En Route': milesCompleted = 345; break;
      case 'Delivered': milesCompleted = 660; break;
      case 'Empty': milesCompleted = 660; break;
    }

    setLoad(prev => ({
      ...prev,
      status: nextStatus,
      currentLocation: location,
      milesRemaining: prev.milesTotal - milesCompleted
    }));

    // Add corresponding audit log
    const newLog: AuditLogEntry = {
      id: String(Date.now() + 1),
      timestamp: getFormattedTime(),
      status: nextStatus,
      message,
      type: 'driver',
      location
    };

    setAuditLogs(prev => [...prev, newLog]);

    // Side-effect: simulate automated notification trigger to broker when driver goes into Loaded, En Route, or Delivered
    if (load.brokerNotified) {
      setTimeout(() => {
        const notifyLog: AuditLogEntry = {
          id: String(Date.now() + 2),
          timestamp: getFormattedTime(),
          status: 'Communication',
          message: `Broker notification dispatched: Driver status changed to "${nextStatus}". Live GPS coordinates broadcasted.`,
          type: 'broker'
        };
        setAuditLogs(prev => [...prev, notifyLog]);
      }, 800);
    }
  };

  // State Mutator: ETA Update
  const handleUpdateEta = (deltaMinutes: number, reason: string) => {
    const updatedEtaStr = calculateEta(deltaMinutes);

    setLoad(prev => ({
      ...prev,
      etaDeltaMinutes: deltaMinutes,
      currentEta: updatedEtaStr,
      delayReason: reason
    }));

    // Log the change
    const newLog: AuditLogEntry = {
      id: String(Date.now() + 3),
      timestamp: getFormattedTime(),
      status: 'Delay',
      message: deltaMinutes > 0 
        ? `Driver reported delay warning (+${deltaMinutes}m). Reason: "${reason}". Live ETA recalculated to ${updatedEtaStr}.`
        : `Driver adjusted itinerary (-${Math.abs(deltaMinutes)}m). Reason: "${reason}". Live ETA: ${updatedEtaStr}.`,
      type: 'driver',
      location: load.currentLocation
    };

    setAuditLogs(prev => [...prev, newLog]);

    // Send warning sync update
    if (deltaMinutes > 0 && load.brokerNotified) {
      setTimeout(() => {
        const brokerAlertLog: AuditLogEntry = {
          id: String(Date.now() + 4),
          timestamp: getFormattedTime(),
          status: 'Communication',
          message: `⚠️ System Auto-Alert: Broker informed via SMS of a ${deltaMinutes}-minute transit delay due to "${reason}".`,
          type: 'broker'
        };
        setAuditLogs(prev => [...prev, brokerAlertLog]);
      }, 1000);
    }
  };

  // State Mutator: Capture Proof of Delivery (POD)
  const handleCapturePod = (signatureName: string, signatureImage: string, podImage: string) => {
    const localTimestamp = getFormattedTime() + " Local";

    setLoad(prev => ({
      ...prev,
      podCaptured: true,
      podImage: podImage,
      podTimestamp: localTimestamp,
      signatureName: signatureName,
      signatureImage: signatureImage
    }));

    // Log the capture
    const newLog: AuditLogEntry = {
      id: String(Date.now() + 5),
      timestamp: getFormattedTime(),
      status: 'Delivered',
      message: `Proof of Delivery (POD) attached. Digitally verified & signed by Receiver Clerk: "${signatureName}".`,
      type: 'driver',
      location: load.destination
    };

    setAuditLogs(prev => [...prev, newLog]);

    // Auto-archive sync system log
    setTimeout(() => {
      const archiveLog: AuditLogEntry = {
        id: String(Date.now() + 6),
        timestamp: getFormattedTime(),
        status: 'System',
        message: `System Archiver: Encrypted BOL and signature document index #POD-${load.loadId} queued for McLeod ERP export.`,
        type: 'system'
      };
      setAuditLogs(prev => [...prev, archiveLog]);
    }, 1200);
  };

  // State Mutator: Toggle Broker Push Notification
  const handleToggleBrokerNotification = () => {
    setLoad(prev => {
      const nextNotified = !prev.brokerNotified;
      
      // Post log
      const newLog: AuditLogEntry = {
        id: String(Date.now() + 7),
        timestamp: getFormattedTime(),
        status: 'Communication',
        message: nextNotified 
          ? `Dispatcher ENABLED automatic broker WhatsApp broadcast channel.`
          : `Dispatcher DISABLED automatic broker broadcast channel. Messaging muted.`,
        type: 'dispatch'
      };
      setAuditLogs(logs => [...logs, newLog]);

      return {
        ...prev,
        brokerNotified: nextNotified
      };
    });
  };

  // State Mutator: Send Direct System Message
  const handleSendSystemMessage = (text: string) => {
    const newLog: AuditLogEntry = {
      id: String(Date.now() + 8),
      timestamp: getFormattedTime(),
      status: load.status,
      message: `Instruction sent to truck tablet: "${text}"`,
      type: 'dispatch'
    };
    setAuditLogs(prev => [...prev, newLog]);
  };

  // State Mutator: Reset Load State to restart the workflow demo
  const handleResetLoad = () => {
    setLoad(INITIAL_LOAD);
    setAuditLogs(INITIAL_AUDIT_LOGS);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      
      {/* GLOBAL NAVBAR */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-sky-500 to-indigo-600 p-2 rounded-xl text-white shadow-md">
              <Truck size={20} className="transform -scale-x-100" />
            </div>
            <div>
              <h1 className="font-display font-bold text-base tracking-tight leading-none">Logistics Dispatch Center</h1>
              <span className="text-[10px] text-sky-400 font-mono uppercase tracking-wider mt-0.5 block">Live Demo Environment</span>
            </div>
          </div>

          {/* VIEW SWITCHER TABS */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800/80 flex items-center gap-1">
            <button
              type="button"
              id="switch-demo-btn"
              onClick={() => { setActiveTab('demo'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'demo' 
                  ? 'bg-sky-500 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers size={13} />
              <span>Side-by-Side Sync Console</span>
            </button>
            
            <button
              type="button"
              id="switch-driver-btn"
              onClick={() => { setActiveTab('driver'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'driver' 
                  ? 'bg-sky-500 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone size={13} />
              <span>Driver Mobile app</span>
            </button>

            <button
              type="button"
              id="switch-dispatch-btn"
              onClick={() => { setActiveTab('dispatch'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'dispatch' 
                  ? 'bg-sky-500 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layout size={13} />
              <span>Dispatcher Dashboard</span>
            </button>
          </div>

        </div>
      </header>

      {/* EDUCATIONAL INTRO BANNER */}
      {showDemoIntro && (
        <div className="bg-gradient-to-r from-sky-500/10 to-indigo-500/10 border-b border-sky-100 p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-start gap-4">
            <div className="flex gap-2.5 items-start">
              <Info className="text-sky-600 shrink-0 mt-0.5" size={18} />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">How to Present this Interactive Prototype:</span>
                <p className="text-slate-600 mt-1 max-w-4xl leading-relaxed">
                  We recommend using the <strong className="text-sky-800 font-semibold">Side-by-Side Sync Console</strong> tab. 
                  When you tap the large action buttons or simulate delays in the <strong className="text-indigo-800 font-semibold">Driver Mobile View</strong>, 
                  the central telemetry map, real-time ETA alerts, verified POD scanner, and automated audit trails in the 
                  <strong className="text-emerald-800 font-semibold">Dispatcher Dashboard</strong> will instantly react to showcase true cloud-sync capabilities.
                </p>
              </div>
            </div>
            <button
              type="button"
              id="close-intro-btn"
              onClick={() => setShowDemoIntro(false)}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1 rounded-sm"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* VIEW RENDER PORTS */}
      <main className="flex-1">
        {activeTab === 'driver' && (
          <div className="py-4">
            <div className="text-center mb-2">
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100">
                📱 Simulated Driver Field Device Screen
              </span>
            </div>
            <DriverView 
              load={load} 
              onUpdateStatus={handleUpdateStatus} 
              onUpdateEta={handleUpdateEta}
              onCapturePod={handleCapturePod}
            />
          </div>
        )}

        {activeTab === 'dispatch' && (
          <div className="py-4">
            <div className="text-center mb-1">
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100">
                🖥️ Centralized Dispatch Operational Control Console
              </span>
            </div>
            <DispatchView 
              load={load}
              auditLogs={auditLogs}
              onToggleBrokerNotification={handleToggleBrokerNotification}
              onSendSystemMessage={handleSendSystemMessage}
              onResetLoad={handleResetLoad}
            />
          </div>
        )}

        {activeTab === 'demo' && (
          <div className="max-w-7xl mx-auto p-4 space-y-4">
            <div className="bg-slate-900 rounded-xl p-3 text-white flex justify-between items-center text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-bold">Real-time Demonstration Console Active</span>
              </div>
              <button
                type="button"
                id="reset-demo-main"
                onClick={handleResetLoad}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-2.5 py-1 rounded-md border border-slate-700 transition-colors flex items-center gap-1"
              >
                <RefreshCw size={11} />
                <span>Reset Demo Lifecycle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              
              {/* Left Side: Mobile Phone Device View (5 Cols on xl) */}
              <div className="xl:col-span-5 bg-slate-100 p-4 rounded-2xl border border-slate-200/80 flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">
                  Interactive Mobile App (Driver)
                </span>
                <DriverView 
                  load={load} 
                  onUpdateStatus={handleUpdateStatus} 
                  onUpdateEta={handleUpdateEta}
                  onCapturePod={handleCapturePod}
                />
              </div>

              {/* Right Side: Dispatch Dashboard View (7 Cols on xl) */}
              <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-2">
                <div className="px-4 pt-3 pb-1 border-b border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Operations Room Console (Dispatcher)
                  </span>
                </div>
                <DispatchView 
                  load={load}
                  auditLogs={auditLogs}
                  onToggleBrokerNotification={handleToggleBrokerNotification}
                  onSendSystemMessage={handleSendSystemMessage}
                  onResetLoad={handleResetLoad}
                />
              </div>

            </div>
          </div>
        )}
      </main>

      {/* APP FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 px-4 mt-auto text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Truck size={14} className="text-sky-400" />
            <span className="font-semibold text-slate-300">Fleet Dispatch & Driver Tracking Prototype</span>
          </div>
          <p className="text-slate-500 font-mono text-[10px]">
            © 2026 FleetLink Inc. Port-to-Yard Telemetry Solutions. Secured with standard ESM bundles.
          </p>
        </div>
      </footer>

    </div>
  );
}

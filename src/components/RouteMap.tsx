import { LoadStatus } from '../types';
import { Truck, MapPin, CheckCircle2, Navigation } from 'lucide-react';

interface RouteMapProps {
  currentStatus: LoadStatus;
  milesCompleted: number;
  milesTotal: number;
}

export default function RouteMap({ currentStatus, milesCompleted, milesTotal }: RouteMapProps) {
  // Define positions on our custom SVG coordinate grid (0-100)
  const stops = [
    { name: "Miami (Port of Miami)", label: "Miami Yard", status: "Pickup", x: 80, y: 88, desc: "Origin & Loading Port" },
    { name: "Fort Lauderdale, FL", label: "F.L. Checkpoint", status: "Loaded", x: 81, y: 80, desc: "Port Security Clearance" },
    { name: "Orlando, FL", label: "Orlando Terminal", status: "En Route", x: 67, y: 56, desc: "I-95 Corridor / I-4 Hub" },
    { name: "Valdosta, GA", label: "GA State Line", status: "En Route", x: 45, y: 34, desc: "Agriculture Inspection Hub" },
    { name: "Macon, GA", label: "Macon Bypass", status: "En Route", x: 34, y: 20, desc: "Weigh Station & Fuel Stop" },
    { name: "Atlanta (CSX Yard)", label: "Atlanta Yard", status: "Delivered", x: 26, y: 10, desc: "Destination Receiver" }
  ];

  // Helper to determine active truck location
  const getTruckPosition = () => {
    switch (currentStatus) {
      case 'Pickup':
        return { x: 80, y: 88, name: "At Origin (Miami Yard)" };
      case 'Loaded':
        return { x: 81, y: 80, name: "Loaded & Dispatched (Fort Lauderdale)" };
      case 'En Route':
        // Show halfway through Georgia/Florida corridor
        return { x: 56, y: 45, name: "In Transit (I-75 Northbound)" };
      case 'Delivered':
      case 'Empty':
        return { x: 26, y: 10, name: "At Destination (Atlanta)" };
      default:
        return { x: 80, y: 88, name: "At Origin" };
    }
  };

  const truckPos = getTruckPosition();

  // Helper to verify if a stop has been passed
  const isStopCompleted = (stopStatus: string, index: number) => {
    const statusOrder: LoadStatus[] = ['Pickup', 'Loaded', 'En Route', 'Delivered', 'Empty'];
    const currentOrderIndex = statusOrder.indexOf(currentStatus);
    
    if (currentStatus === 'En Route') {
      // En route means we completed Pickup and Loaded
      return index <= 1;
    }
    if (currentStatus === 'Delivered' || currentStatus === 'Empty') {
      return index <= 5;
    }
    if (currentStatus === 'Loaded') {
      return index <= 1;
    }
    // Pickup
    return index === 0 && currentStatus !== 'Pickup';
  };

  const pct = Math.round((milesCompleted / milesTotal) * 100);

  return (
    <div className="bg-slate-900 text-white rounded-xl p-4 shadow-xl border border-slate-800 flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Navigation className="text-sky-400 animate-pulse" size={18} />
          <h3 className="font-display font-semibold text-sm tracking-tight text-slate-100">Live Route Telemetry</h3>
        </div>
        <span className="text-[10px] font-mono bg-slate-800 text-sky-400 border border-sky-950 px-2 py-0.5 rounded-full uppercase">
          I-95 to I-75 Corridor
        </span>
      </div>

      {/* SVG Canvas Map */}
      <div className="relative flex-1 min-h-[220px] bg-slate-950/80 rounded-lg overflow-hidden border border-slate-800/60 p-2">
        {/* State border illustration (simplified) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          {/* Georgia / Florida State line */}
          <line x1="10" y1="36" x2="90" y2="36" stroke="#334155" strokeWidth="1" strokeDasharray="4,4" />
          <text x="15" y="33" fill="#64748b" className="text-[9px] font-mono font-medium">GEORGIA</text>
          <text x="15" y="44" fill="#64748b" className="text-[9px] font-mono font-medium">FLORIDA</text>
        </svg>

        {/* Interactive SVG path and nodes */}
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Main Highway Route (Background Line) */}
          <path
            d="M 80 88 Q 83 82 81 80 T 67 56 T 45 34 T 34 20 T 26 10"
            fill="none"
            stroke="#1e293b"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Route path highlight (completed section) */}
          <path
            d={
              currentStatus === 'Pickup' 
                ? "M 80 88 L 80 88" 
                : currentStatus === 'Loaded'
                ? "M 80 88 Q 83 82 81 80"
                : currentStatus === 'En Route'
                ? "M 80 88 Q 83 82 81 80 T 67 56 T 56 45"
                : "M 80 88 Q 83 82 81 80 T 67 56 T 45 34 T 34 20 T 26 10"
            }
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-all duration-1000 ease-in-out"
          />

          {/* Dotted active line */}
          <path
            d="M 80 88 Q 83 82 81 80 T 67 56 T 45 34 T 34 20 T 26 10"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.5"
            strokeDasharray="2,3"
            strokeLinecap="round"
          />

          {/* Connectors / Node markers */}
          {stops.map((stop, index) => {
            const isCompleted = isStopCompleted(stop.status, index);
            const isCurrent = (currentStatus === 'Pickup' && index === 0) ||
                             (currentStatus === 'Loaded' && index === 1) ||
                             (currentStatus === 'En Route' && (index === 2 || index === 3 || index === 4)) ||
                             ((currentStatus === 'Delivered' || currentStatus === 'Empty') && index === 5);
            
            return (
              <g key={stop.name} className="group cursor-help">
                <circle
                  cx={stop.x}
                  cy={stop.y}
                  r={isCurrent ? "4.5" : "3"}
                  fill={isCompleted ? "#10b981" : isCurrent ? "#0284c7" : "#475569"}
                  className="transition-all duration-300"
                />
                {isCurrent && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="8"
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth="1"
                    className="animate-ping"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Labels positioned absolutely over the SVG map */}
        {stops.map((stop, index) => {
          const isCompleted = isStopCompleted(stop.status, index);
          return (
            <div
              key={stop.name}
              className="absolute text-[9px] -translate-y-1/2 -translate-x-1/2 pointer-events-none"
              style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
            >
              {/* Tooltip text when hovered over label area */}
              <div className="relative group">
                <div className={`mt-4 whitespace-nowrap bg-slate-900 border ${isCompleted ? 'border-emerald-500/30' : 'border-slate-800'} text-slate-300 rounded px-1 py-0.5 shadow-md`}>
                  <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${isCompleted ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                  {stop.label}
                </div>
              </div>
            </div>
          );
        })}

        {/* Pulsing Active Truck Icon overlay */}
        <div
          className="absolute -translate-y-1/2 -translate-x-1/2 z-10 transition-all duration-1000 ease-in-out"
          style={{ left: `${truckPos.x}%`, top: `${truckPos.y}%` }}
        >
          <div className="relative flex items-center justify-center">
            <span className="absolute inline-flex h-8 w-8 rounded-full bg-sky-500/35 animate-ping"></span>
            <div className="bg-sky-500 text-white rounded-full p-1.5 shadow-lg border border-sky-300">
              <Truck size={14} className="transform -scale-x-100" />
            </div>
          </div>
        </div>
      </div>

      {/* Progress metrics footer */}
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-center">
        <div>
          <span className="block text-[10px] text-slate-400 font-medium">Distance</span>
          <span className="font-mono text-xs font-semibold text-slate-200">
            {milesCompleted} / {milesTotal} <span className="text-[9px] text-slate-400">mi</span>
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-slate-400 font-medium">Transit Ratio</span>
          <div className="flex items-center justify-center gap-1">
            <div className="w-8 bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div className="bg-sky-500 h-full rounded-full" style={{ width: `${pct}%` }}></div>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-200">{pct}%</span>
          </div>
        </div>
        <div>
          <span className="block text-[10px] text-slate-400 font-medium">Active Zone</span>
          <span className="font-mono text-xs font-semibold text-sky-400 truncate max-w-full block">
            {currentStatus === 'Pickup' ? 'Miami-Dade' : currentStatus === 'Loaded' ? 'Gold Coast' : currentStatus === 'En Route' ? 'I-75 Corridor' : 'Fulton County'}
          </span>
        </div>
      </div>
    </div>
  );
}

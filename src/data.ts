import { LoadState, AuditLogEntry } from './types';

export const INITIAL_LOAD: LoadState = {
  loadId: "LD-4829",
  brokerName: "Titan Global Logistics",
  brokerPhone: "+1 (800) 555-0199",
  origin: "Port of Miami, Terminal 3, Miami, FL",
  destination: "CSX Logistics Yard, Fairburn, Atlanta, GA",
  currentLocation: "Miami Terminal Yard",
  lat: 25.7781,
  lng: -80.1791,
  milesTotal: 660,
  milesRemaining: 660,
  truckNumber: "TK-4029",
  trailerNumber: "TL-5512 (53' Reefer)",
  driverName: "Marcus Vance",
  originalEta: "Tomorrow, 02:30 PM",
  currentEta: "Tomorrow, 02:30 PM",
  etaDeltaMinutes: 0,
  delayReason: "",
  status: "Pickup",
  podCaptured: false,
  podImage: null,
  podTimestamp: null,
  signatureName: null,
  signatureImage: null,
  brokerNotified: true,
  brokerNotificationMethod: "WhatsApp"
};

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "1",
    timestamp: "10:15 AM",
    status: "System",
    message: "Load LD-4829 created by Titan Global Logistics API integration.",
    type: "system"
  },
  {
    id: "2",
    timestamp: "10:30 AM",
    status: "System",
    message: "Load assigned to Driver Marcus Vance, Truck TK-4029, Trailer TL-5512.",
    type: "system"
  },
  {
    id: "3",
    timestamp: "11:00 AM",
    status: "Pickup",
    message: "Marcus Vance accepted dispatch via Driver Mobile. Navigation route loaded.",
    type: "driver",
    location: "Miami Terminal Yard"
  },
  {
    id: "4",
    timestamp: "11:15 AM",
    status: "Pickup",
    message: "Driver checked in at Origin Gates. Port Security cleared.",
    type: "driver",
    location: "Port of Miami, FL"
  }
];

// Coordinate landmarks along Miami -> Atlanta route for visual tracking simulation
// Coordinates:
// Miami: 25.7781, -80.1791
// Fort Lauderdale: 26.1224, -80.1373
// West Palm Beach: 26.7153, -80.0534
// Orlando: 28.5383, -81.3792
// Gainesville: 29.6516, -82.3248
// Valdosta: 30.8327, -83.2785
// Macon: 32.8407, -83.6324
// Atlanta: 33.7490, -84.3880
export const ROUTE_STEPS = [
  { name: "Port of Miami, FL", status: "Pickup", lat: 25.7781, lng: -80.1791, milesFromOrigin: 0 },
  { name: "Fort Lauderdale, FL", status: "Loaded", lat: 26.1224, lng: -80.1373, milesFromOrigin: 30 },
  { name: "Orlando, FL", status: "En Route", lat: 28.5383, lng: -81.3792, milesFromOrigin: 235 },
  { name: "Valdosta, GA (State Line)", status: "En Route", lat: 30.8327, lng: -83.2785, milesFromOrigin: 450 },
  { name: "Macon, GA", status: "En Route", lat: 32.8407, lng: -83.6324, milesFromOrigin: 575 },
  { name: "CSX Logistics Yard, Atlanta, GA", status: "Delivered", lat: 33.7490, lng: -84.3880, milesFromOrigin: 660 }
];

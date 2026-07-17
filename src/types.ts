export type LoadStatus = 'Pickup' | 'Loaded' | 'En Route' | 'Delivered' | 'Empty';

export interface LoadState {
  loadId: string;
  brokerName: string;
  brokerPhone: string;
  origin: string;
  destination: string;
  currentLocation: string;
  lat: number;
  lng: number;
  milesTotal: number;
  milesRemaining: number;
  truckNumber: string;
  trailerNumber: string;
  driverName: string;
  originalEta: string; // e.g., "02:30 PM Tomorrow"
  currentEta: string;
  etaDeltaMinutes: number;
  delayReason: string;
  status: LoadStatus;
  podCaptured: boolean;
  podImage: string | null; // Base64 data URL or mock image
  podTimestamp: string | null;
  signatureName: string | null;
  signatureImage: string | null; // Base64 data URL or mock signature
  brokerNotified: boolean;
  brokerNotificationMethod: 'SMS' | 'WhatsApp' | 'Email';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string; // ISO or local time formatted string
  status: LoadStatus | 'System' | 'Communication' | 'Delay';
  message: string;
  type: 'driver' | 'system' | 'dispatch' | 'broker';
  location?: string;
}

export interface RouteStop {
  name: string;
  type: 'pickup' | 'waypoint' | 'delivery';
  lat: number;
  lng: number;
  completed: boolean;
}

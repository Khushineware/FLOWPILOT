export interface Shipment {
  id: string;
  source: string;
  destination: string;
  source_lat: number;
  source_lng: number;
  dest_lat: number;
  dest_lng: number;
  current_lat: number;
  current_lng: number;
  distance_km: number;
  vehicle: string;
  status: 'On Time' | 'Delayed' | 'In Transit' | 'Delivered';
  eta_hours: number;
  delay_probability: number;
  risk: 'Low' | 'Medium' | 'High' | 'None';
  co2_kg: number;
  departure: string;
  driver: string;
}

export interface Stats {
  total: number;
  delayed: number;
  on_time: number;
  in_transit: number;
  delivered: number;
  avg_delay_probability: number;
  eta_accuracy: number;
  alerts_today: number;
}

export interface Alert {
  id: string;
  type: 'Weather' | 'Traffic' | 'Delay' | 'Accident';
  severity: 'High' | 'Medium' | 'Low';
  title: string;
  description: string;
  location: string;
  lat: number;
  lng: number;
  affected_shipments: string[];
  timestamp: string;
  icon: string;
}

export interface RouteOption {
  mode: string;
  icon: string;
  eta_hours: number;
  cost_inr: number;
  co2_kg: number;
  score: number;
  description: string;
  recommended: boolean;
  highlights: string[];
}

export interface PredictResult {
  source: string;
  destination: string;
  distance_km: number;
  eta_hours: number;
  delay_probability: number;
  delay_minutes: number;
  risk: string;
  confidence: number;
}

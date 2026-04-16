// Database types for RouteIQ Logistics Platform

export type DriverStatus =
  | 'available'
  | 'busy'
  | 'offline'
  | 'on_break';
export type DeliveryStatus =
  | 'pending'
  | 'assigned'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'failed'
  | 'cancelled';
export type RoutePriority = 'urgent' | 'high' | 'medium' | 'low';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'dispatcher' | 'driver' | 'viewer';
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: string;
  user_id: string | null;
  name: string;
  email?: string | null;
  phone: string | null;
  status: DriverStatus;
  current_lat: number | null;
  current_lng: number | null;
  rating?: number | null;
  total_deliveries?: number | null;
  on_time_rate?: number | null;
  efficiency_score?: number | null;
  created_at: string;
  updated_at: string;
  vehicle?: Vehicle;
  active_deliveries?: number;
}

export interface Vehicle {
  id: string;
  driver_id: string | null;
  type?: string | null;
  plate_number: string | null;
  capacity: number | null;
  make?: string | null;
  model: string | null;
  year?: number | null;
  status?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Delivery {
  id: string;
  tracking_number: string;
  customer_name?: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  pickup_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  dropoff_address: string;
  dropoff_lat: number | null;
  dropoff_lng: number | null;
  status: DeliveryStatus;
  priority: RoutePriority;
  estimated_time?: number | null;
  actual_time?: number | null;
  distance?: number | null;
  notes: string | null;
  risk_level?: string | null;
  scheduled_pickup_time?: string | null;
  scheduled_delivery_time?: string | null;
  actual_pickup_time?: string | null;
  actual_delivery_time?: string | null;
  created_at: string;
  updated_at: string;
  assignment?: Assignment | Assignment[];
  driver?: Driver;
}

export interface Assignment {
  id: string;
  delivery_id: string;
  driver_id: string;
  vehicle_id?: string | null;
  assigned_by?: string | null;
  status?: string | null;
  assigned_at: string;
  completed_at: string | null;
  driver?: Driver;
  delivery?: Delivery;
}

export interface Route {
  id: string;
  driver_id: string;
  name: string | null;
  optimized_path?: unknown;
  stops?: unknown;
  total_distance?: number | null;
  estimated_time?: number | null;
  actual_time?: number | null;
  status?: string | null;
  optimization_score?: number | null;
  created_at: string;
  updated_at: string;
  driver?: Driver;
}

export interface RouteWaypoint {
  lat: number;
  lng: number;
  address: string;
  delivery_id?: string;
  type: 'pickup' | 'dropoff' | 'depot';
  order: number;
}

export interface DeliveryLog {
  id: string;
  delivery_id: string;
  status: string;
  message?: string | null;
  metadata?: unknown;
  created_at: string;
}

export interface AnalyticsSnapshot {
  id: string;
  date: string;
  total_deliveries: number;
  completed_deliveries: number;
  failed_deliveries: number;
  on_time_deliveries: number;
  average_delivery_time: number | null;
  total_distance: number | null;
  efficiency_rate: number | null;
  active_drivers: number;
  created_at: string;
}

// Dashboard KPI types
export interface DashboardKPIs {
  activeDeliveries: number;
  driversOnRoute: number;
  completedToday: number;
  onTimePercentage: number;
  averageDeliveryTime: number;
  totalDistanceToday: number;
}

export interface MapMarker {
  id: string;
  type: 'driver' | 'pickup' | 'dropoff' | 'depot';
  lat: number;
  lng: number;
  label: string;
  status?: string;
  driverId?: string;
  deliveryId?: string;
}

export interface AIDispatchSuggestion {
  driverId: string;
  driverName: string;
  deliveryId: string;
  confidence: number;
  reasoning: string;
  estimatedTime: number;
  estimatedDistance: number;
}

export interface RouteOptimizationResult {
  originalDistance: number;
  optimizedDistance: number;
  savings: number;
  savingsPercentage: number;
  waypoints: RouteWaypoint[];
  estimatedDuration: number;
  totalDistanceKm?: number;
}

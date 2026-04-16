import { createClientOrNull } from '@/lib/supabase/server';
import type {
  Driver,
  Delivery,
  Vehicle,
  Route,
  Assignment,
  DashboardKPIs,
  DeliveryLog,
} from '@/lib/types';

function requireDb() {
  return new Error('Supabase is not configured. Add credentials to .env.local.');
}

// Drivers
export async function getDrivers(): Promise<Driver[]> {
  const supabase = await createClientOrNull();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('drivers')
    .select('*, vehicle:vehicles(*)')
    .order('name');

  if (error) throw error;
  return data || [];
}

export async function getDriver(id: string): Promise<Driver | null> {
  const supabase = await createClientOrNull();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('drivers')
    .select('*, vehicle:vehicles(*)')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}

export async function createDriver(
  driver: Omit<Driver, 'id' | 'created_at' | 'updated_at' | 'vehicle'>,
): Promise<Driver> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('drivers')
    .insert(driver)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateDriver(
  id: string,
  updates: Partial<Driver>,
): Promise<Driver> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('drivers')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateDriverLocation(
  id: string,
  lat: number,
  lng: number,
): Promise<void> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { error } = await supabase
    .from('drivers')
    .update({
      current_lat: lat,
      current_lng: lng,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) throw error;
}

// Deliveries
export async function getDeliveries(status?: string): Promise<Delivery[]> {
  const supabase = await createClientOrNull();
  if (!supabase) return [];
  let query = supabase
    .from('deliveries')
    .select(`
      *,
      assignment:assignments(*, driver:drivers(*))
    `)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getDelivery(id: string): Promise<Delivery | null> {
  const supabase = await createClientOrNull();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('deliveries')
    .select(`
      *,
      assignment:assignments(*, driver:drivers(*))
    `)
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}

export async function createDelivery(
  delivery: Omit<
    Delivery,
    'id' | 'created_at' | 'updated_at' | 'tracking_number' | 'assignment' | 'driver'
  >,
): Promise<Delivery> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const trackingNumber = `RIQ-${Date.now().toString(36).toUpperCase()}`;

  const { data, error } = await supabase
    .from('deliveries')
    .insert({ ...delivery, tracking_number: trackingNumber })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateDelivery(
  id: string,
  updates: Partial<Delivery>,
): Promise<Delivery> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('deliveries')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Assignments
export async function createAssignment(
  assignment: Omit<
    Assignment,
    'id' | 'assigned_at' | 'driver' | 'delivery'
  >,
): Promise<Assignment> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('assignments')
    .insert(assignment)
    .select()
    .single();

  if (error) throw error;

  await updateDelivery(assignment.delivery_id, { status: 'assigned' });

  return data;
}

// Routes
export async function getRoutes(): Promise<Route[]> {
  const supabase = await createClientOrNull();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('routes')
    .select('*, driver:drivers(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createRoute(
  route: Omit<Route, 'id' | 'created_at' | 'updated_at' | 'driver' | 'deliveries'>,
): Promise<Route> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('routes')
    .insert(route)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Vehicles
export async function getVehicles(): Promise<Vehicle[]> {
  const supabase = await createClientOrNull();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('plate_number');

  if (error) throw error;
  return data || [];
}

export async function createVehicle(
  vehicle: Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>,
): Promise<Vehicle> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('vehicles')
    .insert(vehicle)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Delivery Logs
export async function createDeliveryLog(
  log: Omit<DeliveryLog, 'id' | 'created_at'>,
): Promise<DeliveryLog> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('delivery_logs')
    .insert(log)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getDeliveryLogs(
  deliveryId: string,
): Promise<DeliveryLog[]> {
  const supabase = await createClientOrNull();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('delivery_logs')
    .select('*')
    .eq('delivery_id', deliveryId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

// Analytics & Dashboard
export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  const supabase = await createClientOrNull();
  if (!supabase) {
    return {
      activeDeliveries: 0,
      driversOnRoute: 0,
      completedToday: 0,
      onTimePercentage: 94.5,
      averageDeliveryTime: 32,
      totalDistanceToday: 0,
    };
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const startIso = startOfDay.toISOString();

  const { count: activeDeliveries } = await supabase
    .from('deliveries')
    .select('*', { count: 'exact', head: true })
    .in('status', ['assigned', 'picked_up', 'in_transit']);

  const { count: driversOnRoute } = await supabase
    .from('drivers')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'busy');

  const { count: completedToday } = await supabase
    .from('deliveries')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'delivered')
    .gte('updated_at', startIso);

  const { data: snapshot } = await supabase
    .from('analytics_snapshots')
    .select('*')
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle();

  const onTimePct =
    snapshot?.efficiency_rate != null
      ? Number(snapshot.efficiency_rate)
      : 94.5;
  const avgTime =
    snapshot?.average_delivery_time != null
      ? Number(snapshot.average_delivery_time)
      : 32;
  const totalDist =
    snapshot?.total_distance != null ? Number(snapshot.total_distance) : 0;

  return {
    activeDeliveries: activeDeliveries || 0,
    driversOnRoute: driversOnRoute || 0,
    completedToday: completedToday || 0,
    onTimePercentage: onTimePct,
    averageDeliveryTime: avgTime,
    totalDistanceToday: totalDist,
  };
}

export async function saveAnalyticsSnapshot(
  snapshot: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const supabase = await createClientOrNull();
  if (!supabase) throw requireDb();
  const { data, error } = await supabase
    .from('analytics_snapshots')
    .insert(snapshot)
    .select()
    .single();

  if (error) throw error;
  return data as Record<string, unknown>;
}

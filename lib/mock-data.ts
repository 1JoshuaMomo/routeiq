import { estimateMinutesFromKm, haversineKm } from '@/lib/geo'

type AnyRecord = Record<string, unknown>

const nowIso = () => new Date().toISOString()
const id = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`

const drivers: AnyRecord[] = [
  {
    id: 'drv_001',
    name: 'John Carter',
    email: 'john@routeiq.local',
    phone: '+1-555-1010',
    status: 'available',
    current_lat: 40.7128,
    current_lng: -74.006,
    total_deliveries: 128,
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 'drv_002',
    name: 'Sarah Lin',
    email: 'sarah@routeiq.local',
    phone: '+1-555-2020',
    status: 'busy',
    current_lat: 40.7589,
    current_lng: -73.9851,
    total_deliveries: 171,
    created_at: nowIso(),
    updated_at: nowIso(),
  },
]

const vehicles: AnyRecord[] = [
  {
    id: 'veh_001',
    driver_id: 'drv_001',
    type: 'van',
    plate_number: 'RTQ-1001',
    capacity: 200,
    make: 'Ford',
    model: 'Transit',
    year: 2023,
    status: 'active',
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 'veh_002',
    driver_id: 'drv_002',
    type: 'truck',
    plate_number: 'RTQ-1002',
    capacity: 450,
    make: 'Mercedes',
    model: 'Sprinter',
    year: 2024,
    status: 'active',
    created_at: nowIso(),
    updated_at: nowIso(),
  },
]

const deliveries: AnyRecord[] = [
  {
    id: 'del_001',
    tracking_number: 'RIQ-DEMO-001',
    customer_name: 'Acme Retail',
    customer_phone: '+1-555-3001',
    customer_email: 'ops@acme.local',
    pickup_address: '12 Warehouse Lane, Manhattan',
    dropoff_address: '500 Madison Ave, Manhattan',
    pickup_lat: 40.741,
    pickup_lng: -73.99,
    dropoff_lat: 40.759,
    dropoff_lng: -73.974,
    priority: 'high',
    status: 'pending',
    scheduled_pickup_time: nowIso(),
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 'del_002',
    tracking_number: 'RIQ-DEMO-002',
    customer_name: 'Blue Pharmacy',
    customer_phone: '+1-555-3002',
    customer_email: 'dispatch@blue.local',
    pickup_address: '20 W 34th St, Manhattan',
    dropoff_address: '85 Delancey St, Manhattan',
    pickup_lat: 40.7496,
    pickup_lng: -73.9879,
    dropoff_lat: 40.718,
    dropoff_lng: -73.9892,
    priority: 'medium',
    status: 'assigned',
    scheduled_pickup_time: nowIso(),
    created_at: nowIso(),
    updated_at: nowIso(),
  },
]

const routes: AnyRecord[] = []

const assignments: AnyRecord[] = []

export function mockListDeliveries(status?: string) {
  const rows = [...deliveries].sort((a, b) =>
    String((b.created_at as string) || '').localeCompare(String((a.created_at as string) || '')),
  )
  if (!status || status === 'all') return rows
  return rows.filter((d) => d.status === status)
}

export function mockCreateDelivery(body: AnyRecord) {
  const row: AnyRecord = {
    id: id('del'),
    tracking_number: `RIQ-${Date.now().toString(36).toUpperCase()}`,
    customer_name: body.customer_name ?? null,
    customer_phone: body.customer_phone ?? null,
    customer_email: body.customer_email ?? null,
    pickup_address: body.pickup_address ?? 'Pickup address',
    dropoff_address: body.dropoff_address ?? 'Dropoff address',
    pickup_lat: body.pickup_lat ?? null,
    pickup_lng: body.pickup_lng ?? null,
    dropoff_lat: body.dropoff_lat ?? null,
    dropoff_lng: body.dropoff_lng ?? null,
    priority: body.priority ?? 'medium',
    status: 'pending',
    scheduled_pickup_time: body.scheduled_pickup_time ?? null,
    scheduled_delivery_time: body.scheduled_delivery_time ?? null,
    notes: body.notes ?? null,
    created_at: nowIso(),
    updated_at: nowIso(),
  }
  deliveries.unshift(row)
  return row
}

export function mockListDrivers() {
  return drivers.map((d) => ({
    ...d,
    vehicle: vehicles.find((v) => v.driver_id === d.id) ?? null,
  }))
}

export function mockCreateDriver(body: AnyRecord) {
  const row: AnyRecord = {
    id: id('drv'),
    name: body.name ?? 'New Driver',
    email: body.email ?? null,
    phone: body.phone ?? null,
    status: body.status ?? 'available',
    current_lat: 40.73 + Math.random() * 0.04,
    current_lng: -73.98 + Math.random() * 0.04,
    total_deliveries: 0,
    created_at: nowIso(),
    updated_at: nowIso(),
  }
  drivers.push(row)
  return row
}

export function mockListVehicles() {
  return [...vehicles]
}

export function mockCreateVehicle(body: AnyRecord) {
  const row: AnyRecord = {
    id: id('veh'),
    driver_id: body.driver_id ?? null,
    type: body.type ?? 'van',
    plate_number: body.plate_number ?? `RTQ-${Math.floor(1000 + Math.random() * 8999)}`,
    capacity: body.capacity ?? 100,
    make: body.make ?? null,
    model: body.model ?? null,
    year: body.year ?? null,
    status: body.status ?? 'active',
    created_at: nowIso(),
    updated_at: nowIso(),
  }
  vehicles.push(row)
  return row
}

export function mockListRoutes() {
  return routes.map((r) => ({
    ...r,
    driver: drivers.find((d) => d.id === r.driver_id) ?? null,
  }))
}

export function mockCreateRoute(body: AnyRecord) {
  const row: AnyRecord = {
    id: id('rte'),
    driver_id: body.driver_id,
    name: body.name ?? null,
    optimized_path: body.optimized_path ?? [],
    stops: body.stops ?? body.delivery_ids ?? [],
    total_distance: body.total_distance ?? null,
    estimated_time: body.estimated_time ?? null,
    status: body.status ?? 'planned',
    optimization_score: body.optimization_score ?? null,
    created_at: nowIso(),
    updated_at: nowIso(),
  }
  routes.unshift(row)

  const deliveryIds = Array.isArray(body.delivery_ids) ? (body.delivery_ids as string[]) : []
  deliveryIds.forEach((deliveryId) => {
    assignments.push({
      id: id('asn'),
      delivery_id: deliveryId,
      driver_id: body.driver_id,
      assigned_by: 'manual',
      status: 'active',
      assigned_at: nowIso(),
    })
    const d = deliveries.find((x) => x.id === deliveryId)
    if (d) {
      d.status = 'assigned'
      d.updated_at = nowIso()
    }
  })

  const driver = drivers.find((d) => d.id === body.driver_id)
  if (driver) {
    driver.status = 'busy'
    driver.updated_at = nowIso()
  }

  return { ...row, driver: driver ?? null }
}

export function mockDashboardStats() {
  const activeDeliveries = deliveries.filter((d) =>
    ['assigned', 'picked_up', 'in_transit'].includes(String(d.status)),
  ).length
  const driversOnRoute = drivers.filter((d) => d.status === 'busy').length
  const completedToday = deliveries.filter((d) => d.status === 'delivered').length

  return {
    activeDeliveries,
    driversOnRoute,
    completedToday,
    onTimePercentage: 95.2,
    averageDeliveryTime: 29,
    totalDistanceToday: 186,
  }
}

export function mockAnalytics(period: string) {
  const stats = mockDashboardStats()
  return {
    period,
    overview: {
      activeDeliveries: stats.activeDeliveries,
      delayedDeliveries: Math.max(0, Math.round(stats.activeDeliveries * 0.15)),
      efficiencyPercent: stats.onTimePercentage,
      onTimePercent: stats.onTimePercentage,
      averageDeliveryTime: stats.averageDeliveryTime,
      totalDistance: stats.totalDistanceToday,
    },
  }
}

export function mockAutoAssign() {
  const pending = deliveries.filter((d) => d.status === 'pending')
  const available = drivers.filter((d) => d.status === 'available')
  const assigned: AnyRecord[] = []
  const skipped: AnyRecord[] = []

  for (const delivery of pending) {
    const driver = available.shift()
    if (!driver) {
      skipped.push({ delivery_id: delivery.id, reason: 'No available drivers' })
      continue
    }
    delivery.status = 'assigned'
    delivery.updated_at = nowIso()
    driver.status = 'busy'
    driver.updated_at = nowIso()
    assignments.push({
      id: id('asn'),
      delivery_id: delivery.id,
      driver_id: driver.id,
      assigned_by: 'ai',
      status: 'active',
      assigned_at: nowIso(),
    })
    assigned.push({
      delivery_id: delivery.id,
      driver_id: driver.id,
      distance_km: 4 + Math.random() * 8,
      estimated_minutes: 12 + Math.round(Math.random() * 18),
    })
  }

  return { assigned, skipped }
}

export function mockOptimize(input: {
  depot: { lat: number; lng: number; address?: string }
  stops: { lat: number; lng: number; address?: string; delivery_id?: string }[]
}) {
  const { depot, stops } = input
  let total = 0
  let prev = depot
  const waypoints: AnyRecord[] = [
    { lat: depot.lat, lng: depot.lng, address: depot.address ?? 'Depot', order: 0, type: 'depot' },
  ]
  stops.forEach((s, i) => {
    total += haversineKm(prev.lat, prev.lng, s.lat, s.lng)
    waypoints.push({
      lat: s.lat,
      lng: s.lng,
      address: s.address ?? 'Stop',
      order: i + 1,
      type: 'pickup',
      delivery_id: s.delivery_id,
    })
    prev = s
  })
  total += haversineKm(prev.lat, prev.lng, depot.lat, depot.lng)
  waypoints.push({
    lat: depot.lat,
    lng: depot.lng,
    address: depot.address ?? 'Depot',
    order: waypoints.length,
    type: 'depot',
  })
  const original = total * 1.28
  return {
    waypoints,
    totalDistanceKm: Number(total.toFixed(2)),
    estimatedMinutes: estimateMinutesFromKm(total),
    originalDistanceKm: Number(original.toFixed(2)),
    savingsKm: Number((original - total).toFixed(2)),
    savingsPercentage: Number((((original - total) / original) * 100).toFixed(1)),
  }
}

export function mockBillingOverview() {
  return {
    plans: [
      { name: 'Starter', price: 49, accounts: 12, active: 7 },
      { name: 'Growth', price: 149, accounts: 21, active: 18 },
      { name: 'Enterprise', price: 499, accounts: 6, active: 5 },
    ],
    mrr: 84200,
    arr: 1010400,
    overdueInvoices: 3,
    collectionRate: 96.4,
    monthlyRevenueTrend: [
      { month: 'Jan', revenue: 55200 },
      { month: 'Feb', revenue: 60300 },
      { month: 'Mar', revenue: 65500 },
      { month: 'Apr', revenue: 72100 },
      { month: 'May', revenue: 78200 },
      { month: 'Jun', revenue: 84200 },
    ],
    recentInvoices: [
      { id: 'INV-1093', customer: 'Acme Health', amount: 12800, status: 'paid' },
      { id: 'INV-1094', customer: 'MediFast', amount: 11100, status: 'paid' },
      { id: 'INV-1095', customer: 'BlueRx', amount: 9800, status: 'overdue' },
      { id: 'INV-1096', customer: 'Metro Labs', amount: 7600, status: 'sent' },
    ],
  }
}

export function mockLiveOpsOverview() {
  return {
    queues: {
      incoming: [
        { id: 'job_1', title: 'Urgent med refill', city: 'Manhattan', priority: 'urgent' },
        { id: 'job_2', title: 'Lab sample pickup', city: 'Queens', priority: 'high' },
      ],
      dispatching: [
        { id: 'job_3', title: 'Hospital route batch', city: 'Brooklyn', priority: 'high' },
      ],
      inTransit: [
        { id: 'job_4', title: 'Clinic transfer', city: 'Bronx', priority: 'medium' },
        { id: 'job_5', title: 'Cold chain drop', city: 'Jersey City', priority: 'high' },
      ],
      exception: [
        { id: 'job_6', title: 'Address mismatch', city: 'Harlem', priority: 'urgent' },
      ],
    },
    stream: [
      { at: nowIso(), type: 'dispatch', text: 'AI assigned drv_001 to del_001' },
      { at: nowIso(), type: 'route', text: 'Route optimized: 18% distance reduction' },
      { at: nowIso(), type: 'alert', text: 'Potential delay flagged for Bronx corridor' },
      { at: nowIso(), type: 'system', text: 'Realtime sync heartbeat healthy' },
    ],
  }
}

"use client"

import useSWR, { mutate } from "swr"
import { createClientOrNull } from "@/lib/supabase/client"

// Generic fetcher for SWR
const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Failed to fetch")
  return res.json()
}

// Supabase fetcher
const supabaseFetcher = async ([table, query]: [string, any]) => {
  const supabase = createClientOrNull()
  if (!supabase) return []
  let request = supabase.from(table).select(query.select || "*")
  
  if (query.filter) {
    Object.entries(query.filter).forEach(([key, value]) => {
      request = request.eq(key, value)
    })
  }
  if (query.order) {
    request = request.order(query.order.column, { ascending: query.order.ascending ?? false })
  }
  if (query.limit) {
    request = request.limit(query.limit)
  }
  if (query.range) {
    request = request.range(query.range[0], query.range[1])
  }

  const { data, error } = await request
  if (error) throw error
  return data
}

// Hook for deliveries
export function useDeliveries(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["deliveries", { select: "*, driver:drivers(*)", ...filters }],
    supabaseFetcher,
    { refreshInterval: 30000 }
  )

  return {
    deliveries: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for drivers
export function useDrivers(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["drivers", { select: "*, vehicle:vehicles(*)", ...filters }],
    supabaseFetcher,
    { refreshInterval: 30000 }
  )

  return {
    drivers: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for vehicles
export function useVehicles(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["vehicles", filters || {}],
    supabaseFetcher,
    { refreshInterval: 60000 }
  )

  return {
    vehicles: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for routes
export function useRoutes(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["routes", { select: "*, driver:drivers(*)", ...filters }],
    supabaseFetcher,
    { refreshInterval: 30000 }
  )

  return {
    routes: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for customers
export function useCustomers(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["customers", filters || {}],
    supabaseFetcher
  )

  return {
    customers: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for warehouses
export function useWarehouses(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["warehouses", filters || {}],
    supabaseFetcher
  )

  return {
    warehouses: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for zones/geofences
export function useZones(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["zones", filters || {}],
    supabaseFetcher
  )

  return {
    zones: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for analytics
export function useAnalytics(period: "day" | "week" | "month" = "day") {
  const { data, error, isLoading } = useSWR(
    `/api/analytics?period=${period}`,
    fetcher,
    { refreshInterval: 60000 }
  )

  return {
    analytics: data,
    isLoading,
    isError: error,
  }
}

// Hook for dashboard stats
export function useDashboardStats() {
  const { data, error, isLoading } = useSWR("/api/dashboard/stats", fetcher, {
    refreshInterval: 15000,
  })

  return {
    stats: data,
    isLoading,
    isError: error,
  }
}

// Hook for incidents
export function useIncidents(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["incidents", { order: { column: "created_at", ascending: false }, ...filters }],
    supabaseFetcher
  )

  return {
    incidents: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for invoices
export function useInvoices(filters?: Record<string, any>) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    ["invoices", { select: "*, customer:customers(*)", ...filters }],
    supabaseFetcher
  )

  return {
    invoices: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Hook for messages/chat
export function useMessages(conversationId: string) {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    conversationId
      ? ["messages", { filter: { conversation_id: conversationId }, order: { column: "created_at", ascending: true } }]
      : null,
    supabaseFetcher
  )

  return {
    messages: data || [],
    isLoading,
    isError: error,
    revalidate,
  }
}

// Mutation helpers
export async function createRecord(table: string, data: any) {
  const supabase = createClientOrNull()
  if (!supabase) throw new Error("Supabase not configured")
  const { data: result, error } = await supabase.from(table).insert(data).select().single()
  if (error) throw error
  mutate([table, {}])
  return result
}

export async function updateRecord(table: string, id: string, data: any) {
  const supabase = createClientOrNull()
  if (!supabase) throw new Error("Supabase not configured")
  const { data: result, error } = await supabase.from(table).update(data).eq("id", id).select().single()
  if (error) throw error
  mutate([table, {}])
  return result
}

export async function deleteRecord(table: string, id: string) {
  const supabase = createClientOrNull()
  if (!supabase) throw new Error("Supabase not configured")
  const { error } = await supabase.from(table).delete().eq("id", id)
  if (error) throw error
  mutate([table, {}])
}

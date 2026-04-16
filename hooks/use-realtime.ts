"use client"

import { useEffect, useState, useCallback } from "react"
import { createClientOrNull } from "@/lib/supabase/client"
import type { RealtimeChannel } from "@supabase/supabase-js"

// Real-time subscription hook for any table
export function useRealtimeSubscription<T>(
  table: string,
  callback?: (payload: { new: T; old: T; eventType: string }) => void
) {
  const [data, setData] = useState<T[]>([])
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const supabase = createClientOrNull()
    if (!supabase) {
      setIsConnected(false)
      return
    }
    let channel: RealtimeChannel

    const setupSubscription = async () => {
      // Initial fetch
      const { data: initialData } = await supabase.from(table).select("*")
      if (initialData) setData(initialData as T[])

      // Subscribe to changes
      channel = supabase
        .channel(`${table}_changes`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table },
          (payload) => {
            const eventType = payload.eventType
            const newRecord = payload.new as T
            const oldRecord = payload.old as T

            setData((prev) => {
              switch (eventType) {
                case "INSERT":
                  return [...prev, newRecord]
                case "UPDATE":
                  return prev.map((item: any) =>
                    item.id === (newRecord as any).id ? newRecord : item
                  )
                case "DELETE":
                  return prev.filter(
                    (item: any) => item.id !== (oldRecord as any).id
                  )
                default:
                  return prev
              }
            })

            callback?.({ new: newRecord, old: oldRecord, eventType })
          }
        )
        .subscribe((status) => {
          setIsConnected(status === "SUBSCRIBED")
        })
    }

    setupSubscription()

    return () => {
      channel?.unsubscribe()
    }
  }, [table, callback])

  return { data, isConnected }
}

// Real-time presence for tracking online users/drivers
export function usePresence(roomId: string, userInfo: Record<string, any>) {
  const [presenceState, setPresenceState] = useState<Record<string, any[]>>({})
  const [onlineCount, setOnlineCount] = useState(0)

  useEffect(() => {
    const supabase = createClientOrNull()
    if (!supabase) return
    
    const channel = supabase.channel(roomId, {
      config: { presence: { key: userInfo.id || "anonymous" } },
    })

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState()
        setPresenceState(state)
        setOnlineCount(Object.keys(state).length)
      })
      .on("presence", { event: "join" }, ({ key, newPresences }) => {
        console.log("User joined:", key, newPresences)
      })
      .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        console.log("User left:", key, leftPresences)
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track(userInfo)
        }
      })

    return () => {
      channel.unsubscribe()
    }
  }, [roomId, userInfo])

  return { presenceState, onlineCount }
}

// Real-time location tracking for drivers
export function useLocationTracking(driverId: string) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isTracking, setIsTracking] = useState(false)

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) return

    setIsTracking(true)
    const supabase = createClientOrNull()
    if (!supabase) {
      setIsTracking(false)
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const newLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        setLocation(newLocation)

        // Update driver location in database
        await supabase
          .from("drivers")
          .update({
            current_lat: newLocation.lat,
            current_lng: newLocation.lng,
            last_location_update: new Date().toISOString(),
          })
          .eq("id", driverId)
      },
      (error) => {
        console.error("Geolocation error:", error)
        setIsTracking(false)
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    )

    return () => {
      navigator.geolocation.clearWatch(watchId)
      setIsTracking(false)
    }
  }, [driverId])

  return { location, isTracking, startTracking }
}

// Real-time notifications
export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const supabase = createClientOrNull()
    if (!supabase) return

    // Fetch initial notifications
    const fetchNotifications = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50)

      if (data) {
        setNotifications(data)
        setUnreadCount(data.filter((n) => !n.is_read).length)
      }
    }

    fetchNotifications()

    // Subscribe to new notifications
    const channel = supabase
      .channel(`notifications_${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new as any, ...prev])
          setUnreadCount((prev) => prev + 1)
        }
      )
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [userId])

  const markAsRead = useCallback(
    async (notificationId: string) => {
      const supabase = createClientOrNull()
      if (!supabase) return
      await supabase
        .from("notifications")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq("id", notificationId)

      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    },
    []
  )

  const markAllAsRead = useCallback(async () => {
    const supabase = createClientOrNull()
    if (!supabase) return
    await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("is_read", false)

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    setUnreadCount(0)
  }, [userId])

  return { notifications, unreadCount, markAsRead, markAllAsRead }
}

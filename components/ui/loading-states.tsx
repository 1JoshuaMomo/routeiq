"use client"

import { cn } from "@/lib/utils"
import { Truck, Package, MapPin, Loader2 } from "lucide-react"

// Full page loading spinner
export function PageLoader({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-muted border-t-primary" />
        <Truck className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-primary" />
      </div>
      <p className="text-muted-foreground animate-pulse">{message}</p>
    </div>
  )
}

// Card skeleton loader
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card p-6", className)}>
      <div className="space-y-3">
        <div className="h-4 w-1/3 rounded bg-muted animate-pulse" />
        <div className="h-8 w-2/3 rounded bg-muted animate-pulse" />
        <div className="h-4 w-1/2 rounded bg-muted animate-pulse" />
      </div>
    </div>
  )
}

// Table row skeleton
export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <div className="flex items-center gap-4 p-4 border-b">
      {Array.from({ length: columns }).map((_, i) => (
        <div
          key={i}
          className="h-4 flex-1 rounded bg-muted animate-pulse"
          style={{ animationDelay: `${i * 100}ms` }}
        />
      ))}
    </div>
  )
}

// KPI card skeleton
export function KPISkeleton() {
  return (
    <div className="rounded-lg border bg-card p-6 space-y-2">
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 rounded bg-muted animate-pulse" />
        <div className="h-8 w-8 rounded bg-muted animate-pulse" />
      </div>
      <div className="h-8 w-24 rounded bg-muted animate-pulse" />
      <div className="h-3 w-16 rounded bg-muted animate-pulse" />
    </div>
  )
}

// Map skeleton
export function MapSkeleton() {
  return (
    <div className="relative h-full w-full rounded-lg bg-muted overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted-foreground/10 animate-pulse" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
        <MapPin className="h-8 w-8 text-muted-foreground animate-bounce" />
        <span className="text-sm text-muted-foreground">Loading map...</span>
      </div>
      {/* Fake map grid lines */}
      <div className="absolute inset-0 grid-pattern opacity-30" />
    </div>
  )
}

// Chart skeleton
export function ChartSkeleton({ type = "bar" }: { type?: "bar" | "line" | "pie" }) {
  return (
    <div className="relative h-64 w-full rounded-lg bg-card border p-4">
      <div className="h-4 w-32 rounded bg-muted animate-pulse mb-4" />
      {type === "bar" && (
        <div className="flex items-end justify-around h-48 gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-muted animate-pulse"
              style={{
                height: `${Math.random() * 60 + 20}%`,
                animationDelay: `${i * 100}ms`,
              }}
            />
          ))}
        </div>
      )}
      {type === "line" && (
        <div className="relative h-48">
          <svg className="w-full h-full">
            <path
              d="M 0 150 Q 50 120 100 130 T 200 100 T 300 110 T 400 80"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-muted animate-draw-line"
            />
          </svg>
        </div>
      )}
      {type === "pie" && (
        <div className="flex items-center justify-center h-48">
          <div className="h-32 w-32 rounded-full border-8 border-muted animate-spin-slow" />
        </div>
      )}
    </div>
  )
}

// List item skeleton
export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 border-b">
      <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-32 rounded bg-muted animate-pulse" />
        <div className="h-3 w-24 rounded bg-muted animate-pulse" />
      </div>
      <div className="h-6 w-16 rounded-full bg-muted animate-pulse" />
    </div>
  )
}

// Delivery card skeleton
export function DeliveryCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-5 w-24 rounded bg-muted animate-pulse" />
        <div className="h-6 w-20 rounded-full bg-muted animate-pulse" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-muted animate-pulse" />
          <div className="h-4 flex-1 rounded bg-muted animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-muted animate-pulse" />
          <div className="h-4 flex-1 rounded bg-muted animate-pulse" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t">
        <div className="h-4 w-20 rounded bg-muted animate-pulse" />
        <div className="h-4 w-16 rounded bg-muted animate-pulse" />
      </div>
    </div>
  )
}

// Driver card skeleton
export function DriverCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-32 rounded bg-muted animate-pulse" />
          <div className="h-4 w-24 rounded bg-muted animate-pulse" />
        </div>
        <div className="h-6 w-16 rounded-full bg-muted animate-pulse" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-1">
            <div className="h-3 w-12 rounded bg-muted animate-pulse" />
            <div className="h-5 w-8 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}

// Inline spinner
export function InlineSpinner({
  size = "sm",
  className,
}: {
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  }

  return (
    <Loader2
      className={cn("animate-spin text-primary", sizeClasses[size], className)}
    />
  )
}

// Truck animation loader
export function TruckLoader() {
  return (
    <div className="relative h-16 w-full overflow-hidden">
      <div className="absolute bottom-2 left-0 right-0 h-0.5 bg-muted" />
      <div className="animate-truck">
        <Truck className="h-8 w-8 text-primary" />
      </div>
    </div>
  )
}

// Package pulse loader
export function PackageLoader() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="relative">
        <Package className="h-12 w-12 text-primary animate-bounce-subtle" />
        <div className="absolute inset-0 animate-ping-slow">
          <Package className="h-12 w-12 text-primary opacity-50" />
        </div>
      </div>
    </div>
  )
}

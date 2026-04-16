"use client"

import { cn } from "@/lib/utils"

type StatusVariant =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "pending"
  | "neutral"
  | "active"
  | "inactive"

interface StatusBadgeProps {
  status: StatusVariant
  label: string
  pulse?: boolean
  size?: "sm" | "md" | "lg"
  className?: string
}

const statusConfig: Record<
  StatusVariant,
  { bg: string; text: string; dot: string }
> = {
  success: {
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  warning: {
    bg: "bg-amber-100 dark:bg-amber-900/30",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  error: {
    bg: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-700 dark:text-red-400",
    dot: "bg-red-500",
  },
  info: {
    bg: "bg-blue-100 dark:bg-blue-900/30",
    text: "text-blue-700 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  pending: {
    bg: "bg-orange-100 dark:bg-orange-900/30",
    text: "text-orange-700 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  neutral: {
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-700 dark:text-gray-400",
    dot: "bg-gray-500",
  },
  active: {
    bg: "bg-primary/10",
    text: "text-primary",
    dot: "bg-primary",
  },
  inactive: {
    bg: "bg-muted",
    text: "text-muted-foreground",
    dot: "bg-muted-foreground",
  },
}

const sizeConfig = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-3 py-1.5 text-base",
}

export function StatusBadge({
  status,
  label,
  pulse = false,
  size = "md",
  className,
}: StatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium",
        config.bg,
        config.text,
        sizeConfig[size],
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              config.dot
            )}
          />
        )}
        <span
          className={cn("relative inline-flex h-2 w-2 rounded-full", config.dot)}
        />
      </span>
      {label}
    </span>
  )
}

// Delivery status mapper
export function getDeliveryStatus(
  status: string
): { variant: StatusVariant; label: string } {
  const statusMap: Record<string, { variant: StatusVariant; label: string }> = {
    pending: { variant: "pending", label: "Pending" },
    assigned: { variant: "info", label: "Assigned" },
    picked_up: { variant: "active", label: "Picked Up" },
    in_transit: { variant: "warning", label: "In Transit" },
    out_for_delivery: { variant: "info", label: "Out for Delivery" },
    delivered: { variant: "success", label: "Delivered" },
    failed: { variant: "error", label: "Failed" },
    cancelled: { variant: "neutral", label: "Cancelled" },
    returned: { variant: "warning", label: "Returned" },
  }

  return statusMap[status] || { variant: "neutral", label: status }
}

// Driver status mapper
export function getDriverStatus(
  status: string
): { variant: StatusVariant; label: string } {
  const statusMap: Record<string, { variant: StatusVariant; label: string }> = {
    available: { variant: "success", label: "Available" },
    busy: { variant: "active", label: "On delivery" },
    on_delivery: { variant: "active", label: "On Delivery" },
    on_break: { variant: "warning", label: "On Break" },
    offline: { variant: "inactive", label: "Offline" },
  }

  return statusMap[status] || { variant: "neutral", label: status }
}

// Vehicle status mapper
export function getVehicleStatus(
  status: string
): { variant: StatusVariant; label: string } {
  const statusMap: Record<string, { variant: StatusVariant; label: string }> = {
    available: { variant: "success", label: "Available" },
    in_use: { variant: "active", label: "In Use" },
    maintenance: { variant: "warning", label: "Maintenance" },
    out_of_service: { variant: "error", label: "Out of Service" },
  }

  return statusMap[status] || { variant: "neutral", label: status }
}

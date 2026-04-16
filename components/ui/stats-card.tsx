"use client"

import { cn } from "@/lib/utils"
import { AnimatedCounter, formatCompactNumber } from "./animated-counter"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface StatsCardProps {
  title: string
  value: number
  previousValue?: number
  format?: "number" | "currency" | "percent" | "compact"
  prefix?: string
  suffix?: string
  icon?: LucideIcon
  iconColor?: string
  trend?: "up" | "down" | "neutral"
  trendValue?: number
  description?: string
  className?: string
  animate?: boolean
}

export function StatsCard({
  title,
  value,
  previousValue,
  format = "number",
  prefix = "",
  suffix = "",
  icon: Icon,
  iconColor = "text-primary",
  trend,
  trendValue,
  description,
  className,
  animate = true,
}: StatsCardProps) {
  // Calculate trend if previousValue provided
  const calculatedTrend = previousValue
    ? value > previousValue
      ? "up"
      : value < previousValue
      ? "down"
      : "neutral"
    : trend

  const calculatedTrendValue =
    trendValue ??
    (previousValue
      ? Math.abs(((value - previousValue) / previousValue) * 100)
      : undefined)

  const formatValue = (val: number): string => {
    switch (format) {
      case "currency":
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(val)
      case "percent":
        return `${val.toFixed(1)}%`
      case "compact":
        return formatCompactNumber(val)
      default:
        return val.toLocaleString()
    }
  }

  const TrendIcon =
    calculatedTrend === "up"
      ? TrendingUp
      : calculatedTrend === "down"
      ? TrendingDown
      : Minus

  const trendColor =
    calculatedTrend === "up"
      ? "text-emerald-600"
      : calculatedTrend === "down"
      ? "text-red-600"
      : "text-muted-foreground"

  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-6 card-hover",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2">
            {animate ? (
              <AnimatedCounter
                value={value}
                prefix={prefix}
                suffix={suffix}
                formatter={formatValue}
                className="text-3xl font-bold tracking-tight"
              />
            ) : (
              <span className="text-3xl font-bold tracking-tight">
                {prefix}
                {formatValue(value)}
                {suffix}
              </span>
            )}
          </div>
          {(calculatedTrend || description) && (
            <div className="flex items-center gap-2 text-sm">
              {calculatedTrend && calculatedTrendValue !== undefined && (
                <span className={cn("flex items-center gap-0.5", trendColor)}>
                  <TrendIcon className="h-4 w-4" />
                  {calculatedTrendValue.toFixed(1)}%
                </span>
              )}
              {description && (
                <span className="text-muted-foreground">{description}</span>
              )}
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              "rounded-lg bg-muted p-3",
              iconColor
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  )
}

// Mini stats for inline use
export function MiniStat({
  label,
  value,
  trend,
}: {
  label: string
  value: string | number
  trend?: "up" | "down"
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
      {trend && (
        <span
          className={cn(
            "text-xs",
            trend === "up" ? "text-emerald-600" : "text-red-600"
          )}
        >
          {trend === "up" ? "+" : "-"}
        </span>
      )}
    </div>
  )
}

// Progress stat card
export function ProgressStatCard({
  title,
  current,
  total,
  unit = "",
  className,
}: {
  title: string
  current: number
  total: number
  unit?: string
  className?: string
}) {
  const percentage = total > 0 ? (current / total) * 100 : 0

  return (
    <div className={cn("rounded-xl border bg-card p-6", className)}>
      <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
      <div className="flex items-baseline gap-1 mb-3">
        <AnimatedCounter
          value={current}
          className="text-2xl font-bold"
        />
        <span className="text-muted-foreground">
          / {total.toLocaleString()} {unit}
        </span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        {percentage.toFixed(1)}% complete
      </p>
    </div>
  )
}

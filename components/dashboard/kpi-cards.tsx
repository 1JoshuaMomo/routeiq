'use client';

import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  TrendingUp,
  MapPin,
} from 'lucide-react';
import type { DashboardKPIs } from '@/lib/types';
import { StatsCard } from '@/components/ui/stats-card';

interface KPICardsProps {
  kpis: DashboardKPIs;
}

export function KPICards({ kpis }: KPICardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <StatsCard
        title="Active Deliveries"
        value={kpis.activeDeliveries}
        format="number"
        icon={Package}
        description="In progress"
        className="animate-slide-up stagger-1 opacity-0 [animation-fill-mode:forwards]"
      />
      <StatsCard
        title="Drivers on delivery"
        value={kpis.driversOnRoute}
        format="number"
        icon={Truck}
        description="Busy now"
        className="animate-slide-up stagger-2 opacity-0 [animation-fill-mode:forwards]"
      />
      <StatsCard
        title="Completed today"
        value={kpis.completedToday}
        format="number"
        icon={CheckCircle2}
        description="Since midnight"
        className="animate-slide-up stagger-3 opacity-0 [animation-fill-mode:forwards]"
      />
      <StatsCard
        title="On-time rate"
        value={kpis.onTimePercentage}
        format="percent"
        icon={Clock}
        description="Rolling window"
        className="animate-slide-up stagger-4 opacity-0 [animation-fill-mode:forwards]"
      />
      <StatsCard
        title="Avg. delivery time"
        value={kpis.averageDeliveryTime}
        format="number"
        suffix=" min"
        icon={TrendingUp}
        description="Per stop"
        className="animate-slide-up stagger-5 opacity-0 [animation-fill-mode:forwards]"
      />
      <StatsCard
        title="Distance today"
        value={kpis.totalDistanceToday}
        format="compact"
        suffix=" km"
        icon={MapPin}
        description="Fleet total"
        className="animate-slide-up stagger-6 opacity-0 [animation-fill-mode:forwards]"
      />
    </div>
  );
}

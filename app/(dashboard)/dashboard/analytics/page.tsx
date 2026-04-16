import { Suspense } from 'react';
import { getDashboardKPIs } from '@/lib/database';
import { 
  DeliveriesChart, 
  DeliveryTimeChart, 
  DriverPerformanceChart, 
  DeliveryStatusChart,
  DistanceChart,
} from '@/components/dashboard/analytics-charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  TrendingUp,
  TrendingDown,
  Package,
  Clock,
  Truck,
  MapPin,
  Calendar,
  type LucideIcon,
} from 'lucide-react';

type MetricChangeType = 'positive' | 'negative' | 'neutral';

async function AnalyticsKPIs() {
  const kpis = await getDashboardKPIs();

  const metrics: {
    title: string;
    value: string;
    change: string;
    changeType: MetricChangeType;
    icon: LucideIcon;
    description: string;
  }[] = [
    {
      title: 'Total Deliveries',
      value: (kpis.completedToday + kpis.activeDeliveries).toString(),
      change: '+12.5%',
      changeType: 'positive' as const,
      icon: Package,
      description: 'This week',
    },
    {
      title: 'On-Time Rate',
      value: `${kpis.onTimePercentage}%`,
      change: '+2.1%',
      changeType: 'positive' as const,
      icon: Clock,
      description: 'vs last week',
    },
    {
      title: 'Avg Delivery Time',
      value: `${kpis.averageDeliveryTime} min`,
      change: '-5 min',
      changeType: 'positive' as const,
      icon: TrendingDown,
      description: 'vs last week',
    },
    {
      title: 'Active Drivers',
      value: kpis.driversOnRoute.toString(),
      change: '85%',
      changeType: 'neutral' as const,
      icon: Truck,
      description: 'utilization',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {metric.title}
            </CardTitle>
            <metric.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
            <div className="flex items-center gap-1 mt-1">
              <Badge
                variant="secondary"
                className={
                  metric.changeType === 'positive'
                    ? 'bg-accent/10 text-accent'
                    : metric.changeType === 'negative'
                    ? 'bg-destructive/10 text-destructive'
                    : ''
                }
              >
                {metric.changeType === 'positive' ? (
                  <TrendingUp className="mr-1 h-3 w-3" />
                ) : metric.changeType === 'negative' ? (
                  <TrendingDown className="mr-1 h-3 w-3" />
                ) : null}
                {metric.change}
              </Badge>
              <span className="text-xs text-muted-foreground">{metric.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function KPISkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-4 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-60 mt-1" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[300px] w-full" />
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track performance metrics and operational insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select defaultValue="7d">
            <SelectTrigger className="w-[140px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 hours</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Cards */}
      <Suspense fallback={<KPISkeleton />}>
        <AnalyticsKPIs />
      </Suspense>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<ChartSkeleton />}>
          <DeliveriesChart />
        </Suspense>
        <Suspense fallback={<ChartSkeleton />}>
          <DeliveryStatusChart />
        </Suspense>
        <Suspense fallback={<ChartSkeleton />}>
          <DeliveryTimeChart />
        </Suspense>
        <Suspense fallback={<ChartSkeleton />}>
          <DistanceChart />
        </Suspense>
      </div>

      {/* Full-width chart */}
      <Suspense fallback={<ChartSkeleton />}>
        <DriverPerformanceChart />
      </Suspense>
    </div>
  );
}

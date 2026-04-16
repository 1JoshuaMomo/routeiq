import { Suspense } from 'react';
import { KPICards } from '@/components/dashboard/kpi-cards';
import { LiveMap } from '@/components/dashboard/live-map';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { getDashboardKPIs } from '@/lib/database';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

async function DashboardKPIs() {
  const kpis = await getDashboardKPIs();
  return <KPICards kpis={kpis} />;
}

function KPISkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {[...Array(6)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Operations Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Real-time overview of your fleet and deliveries
        </p>
      </div>

      {/* KPIs */}
      <Suspense fallback={<KPISkeleton />}>
        <DashboardKPIs />
      </Suspense>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Map - takes 2 columns */}
        <div className="lg:col-span-2">
          <LiveMap />
        </div>
        
        {/* Activity Feed - takes 1 column */}
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}

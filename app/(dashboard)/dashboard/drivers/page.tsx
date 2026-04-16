import { Suspense } from 'react';
import { getDrivers } from '@/lib/database';
import { DriversGrid } from '@/components/dashboard/drivers-grid';
import { NewDriverDialog } from '@/components/dashboard/new-driver-dialog';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Truck, Coffee, WifiOff } from 'lucide-react';
import type { Driver } from '@/lib/types';

async function DriversStats({ drivers }: { drivers: Driver[] }) {
  const availableCount = drivers.filter(d => d.status === 'available').length;
  const onRouteCount = drivers.filter(d => d.status === 'busy').length;
  const onBreakCount = drivers.filter(d => d.status === 'on_break').length;
  const offlineCount = drivers.filter(d => d.status === 'offline').length;

  const stats = [
    { label: 'Total Drivers', value: drivers.length, icon: Users, color: 'text-foreground' },
    { label: 'Available', value: availableCount, icon: Truck, color: 'text-accent' },
    { label: 'On Route', value: onRouteCount, icon: Truck, color: 'text-primary' },
    { label: 'On Break', value: onBreakCount, icon: Coffee, color: 'text-chart-3' },
    { label: 'Offline', value: offlineCount, icon: WifiOff, color: 'text-muted-foreground' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-secondary ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function DriversContent() {
  let drivers: Driver[] = [];
  
  try {
    drivers = await getDrivers();
  } catch (error) {
    console.error('Error fetching drivers:', error);
  }

  return (
    <div className="space-y-6">
      <DriversStats drivers={drivers} />
      <DriversGrid drivers={drivers} />
    </div>
  );
}

function DriversSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-4 pt-6">
              <Skeleton className="h-12 w-12 rounded-lg" />
              <div>
                <Skeleton className="h-8 w-12 mb-1" />
                <Skeleton className="h-4 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-5 w-32 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function DriversPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Drivers</h1>
          <p className="text-muted-foreground mt-1">
            Manage your fleet drivers and their assignments
          </p>
        </div>
        <NewDriverDialog />
      </div>

      <Suspense fallback={<DriversSkeleton />}>
        <DriversContent />
      </Suspense>
    </div>
  );
}

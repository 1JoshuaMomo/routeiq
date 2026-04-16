import { Suspense } from 'react';
import { getDrivers, getDeliveries, getRoutes } from '@/lib/database';
import { RouteOptimizer } from '@/components/dashboard/route-optimizer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Route, Zap, Clock, MapPin, CheckCircle2, Navigation } from 'lucide-react';
import type { Driver, Delivery, Route as RouteType } from '@/lib/types';

function stopCount(route: RouteType) {
  const s = route.stops;
  if (Array.isArray(s)) return s.length;
  const p = route.optimized_path;
  if (Array.isArray(p)) return p.length;
  return 0;
}

async function ActiveRoutes({ routes }: { routes: RouteType[] }) {
  const activeRoutes = routes.filter(
    (r) => r.status !== 'completed' && r.status !== 'cancelled'
  );
  
  if (activeRoutes.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12">
        <Route className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No Active Routes</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Create a new optimized route to get started
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {activeRoutes.map((route) => (
        <Card key={route.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{route.name || `Route #${route.id.slice(0, 8)}`}</CardTitle>
              <Badge variant={route.optimization_score != null ? 'default' : 'secondary'}>
                {route.optimization_score != null ? 'Optimized' : 'Planned'}
              </Badge>
            </div>
            {route.driver && (
              <CardDescription>
                Driver: {route.driver.name}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {stopCount(route)} stops
              </div>
              {route.total_distance != null && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Navigation className="h-4 w-4" />
                  {Number(route.total_distance).toFixed(1)} km
                </div>
              )}
              {route.estimated_time != null && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {route.estimated_time} min
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function CompletedRoutes({ routes }: { routes: RouteType[] }) {
  const completedRoutes = routes.filter((r) => r.status === 'completed');
  
  if (completedRoutes.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12">
        <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No Completed Routes</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Completed routes will appear here
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {completedRoutes.map((route) => (
        <Card key={route.id} className="opacity-75">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{route.name || `Route #${route.id.slice(0, 8)}`}</CardTitle>
              <Badge variant="outline" className="text-accent border-accent">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Completed
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>{stopCount(route)} stops</span>
              {route.total_distance != null && (
                <span>{Number(route.total_distance).toFixed(1)} km</span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function RoutesContent() {
  let drivers: Driver[] = [];
  let deliveries: Delivery[] = [];
  let routes: RouteType[] = [];
  
  try {
    [drivers, deliveries, routes] = await Promise.all([
      getDrivers(),
      getDeliveries('pending'),
      getRoutes(),
    ]);
  } catch (error) {
    console.error('Error fetching data:', error);
  }

  const pendingDeliveries = deliveries.filter(d => d.status === 'pending');

  return (
    <Tabs defaultValue="optimize" className="space-y-6">
      <TabsList>
        <TabsTrigger value="optimize" className="gap-2">
          <Zap className="h-4 w-4" />
          Optimize
        </TabsTrigger>
        <TabsTrigger value="active" className="gap-2">
          <Route className="h-4 w-4" />
          Active Routes
          <Badge variant="secondary" className="ml-1">
            {
              routes.filter(
                (r) => r.status !== 'completed' && r.status !== 'cancelled'
              ).length
            }
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="completed" className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          Completed
        </TabsTrigger>
      </TabsList>

      <TabsContent value="optimize">
        <RouteOptimizer drivers={drivers} pendingDeliveries={pendingDeliveries} />
      </TabsContent>

      <TabsContent value="active">
        <ActiveRoutes routes={routes} />
      </TabsContent>

      <TabsContent value="completed">
        <CompletedRoutes routes={routes} />
      </TabsContent>
    </Tabs>
  );
}

function RoutesSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {[1, 2].map((i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-60 mt-2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function RoutesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Route Optimization</h1>
        <p className="text-muted-foreground mt-1">
          AI-powered route planning to minimize distance and delivery time
        </p>
      </div>

      <Suspense fallback={<RoutesSkeleton />}>
        <RoutesContent />
      </Suspense>
    </div>
  );
}

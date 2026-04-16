import { Suspense } from 'react';
import { getDeliveries } from '@/lib/database';
import { DeliveriesTable } from '@/components/dashboard/deliveries-table';
import { NewDeliveryDialog } from '@/components/dashboard/new-delivery-dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, Clock, Truck, CheckCircle2, XCircle } from 'lucide-react';
import type { Delivery } from '@/lib/types';

async function DeliveriesContent() {
  let deliveries: Delivery[] = [];
  
  try {
    deliveries = await getDeliveries();
  } catch (error) {
    // Return empty array on error - will show empty state
    console.error('Error fetching deliveries:', error);
  }

  const pendingCount = deliveries.filter(d => d.status === 'pending').length;
  const inTransitCount = deliveries.filter(d => d.status === 'in_transit' || d.status === 'assigned').length;
  const completedCount = deliveries.filter(d => d.status === 'delivered').length;
  const failedCount = deliveries.filter(d => d.status === 'failed').length;

  return (
    <Tabs defaultValue="all" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-full overflow-x-auto custom-scrollbar">
          <TabsList className="w-max min-w-full sm:min-w-0">
          <TabsTrigger value="all" className="gap-2">
            <Package className="h-4 w-4" />
            All
            <Badge variant="secondary" className="ml-1">{deliveries.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="h-4 w-4" />
            Pending
            <Badge variant="secondary" className="ml-1">{pendingCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="in_transit" className="gap-2">
            <Truck className="h-4 w-4" />
            In Transit
            <Badge variant="secondary" className="ml-1">{inTransitCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Completed
            <Badge variant="secondary" className="ml-1">{completedCount}</Badge>
          </TabsTrigger>
        </TabsList>
        </div>
        <NewDeliveryDialog />
      </div>

      <TabsContent value="all">
        <Card>
          <CardHeader>
            <CardTitle>All Deliveries</CardTitle>
            <CardDescription>
              Manage and track all your deliveries in one place
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeliveriesTable deliveries={deliveries} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="pending">
        <Card>
          <CardHeader>
            <CardTitle>Pending Deliveries</CardTitle>
            <CardDescription>
              Deliveries awaiting driver assignment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeliveriesTable 
              deliveries={deliveries.filter(d => d.status === 'pending')} 
            />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="in_transit">
        <Card>
          <CardHeader>
            <CardTitle>In Transit</CardTitle>
            <CardDescription>
              Deliveries currently being transported
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeliveriesTable 
              deliveries={deliveries.filter(d => d.status === 'in_transit' || d.status === 'assigned')} 
            />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="completed">
        <Card>
          <CardHeader>
            <CardTitle>Completed Deliveries</CardTitle>
            <CardDescription>
              Successfully delivered orders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeliveriesTable 
              deliveries={deliveries.filter(d => d.status === 'delivered')} 
            />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function DeliveriesSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-64 mt-2" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-4">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DeliveriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Deliveries</h1>
        <p className="text-muted-foreground mt-1">
          Create, assign, and track all your delivery orders
        </p>
      </div>

      <Suspense fallback={<DeliveriesSkeleton />}>
        <DeliveriesContent />
      </Suspense>
    </div>
  );
}

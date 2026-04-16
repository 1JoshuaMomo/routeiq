import { getVehicles, getDrivers } from '@/lib/database';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Truck, Gauge, Hash } from 'lucide-react';
import type { Vehicle, Driver } from '@/lib/types';

export default async function FleetPage() {
  let vehicles: Vehicle[] = [];
  let drivers: Driver[] = [];
  try {
    [vehicles, drivers] = await Promise.all([getVehicles(), getDrivers()]);
  } catch {
    /* empty */
  }

  const byDriver = new Map(drivers.map((d) => [d.id, d]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Fleet & vehicles</h1>
        <p className="text-muted-foreground mt-1">
          Capacity, plates, and linkage to drivers (schema:{' '}
          <code className="text-xs">vehicles.driver_id</code>).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {vehicles.length === 0 ? (
          <Card className="md:col-span-2 xl:col-span-3">
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Truck className="h-12 w-12 mb-4 opacity-50" />
              <p>No vehicles yet. Insert rows in Supabase or use the vehicles API.</p>
            </CardContent>
          </Card>
        ) : (
          vehicles.map((v) => {
            const driver = v.driver_id ? byDriver.get(v.driver_id) : undefined;
            return (
              <Card key={v.id} className="card-hover overflow-hidden">
                <CardHeader className="border-b bg-muted/30">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg font-mono">
                      {v.plate_number || '—'}
                    </CardTitle>
                    <Badge variant="secondary">{v.type || 'van'}</Badge>
                  </div>
                  <CardDescription>
                    {[v.make, v.model].filter(Boolean).join(' ') || 'Vehicle'}
                    {v.year ? ` · ${v.year}` : ''}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Gauge className="h-4 w-4 text-muted-foreground" />
                    <span>Capacity: {v.capacity ?? '—'} (units)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span>Status: {v.status || 'active'}</span>
                  </div>
                  {driver && (
                    <div className="rounded-md bg-primary/5 px-3 py-2 text-sm">
                      <span className="text-muted-foreground">Driver: </span>
                      {driver.name}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

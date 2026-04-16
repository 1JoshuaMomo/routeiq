'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Route, 
  Zap, 
  Clock, 
  Fuel, 
  MapPin, 
  ArrowRight,
  CheckCircle2,
  Loader2,
  TrendingDown,
  Navigation,
} from 'lucide-react';
import type { Driver, Delivery, RouteOptimizationResult } from '@/lib/types';

interface RouteOptimizerProps {
  drivers: Driver[];
  pendingDeliveries: Delivery[];
}

const DEFAULT_DEPOT = {
  lat: 40.7425,
  lng: -74.0061,
  address: 'Main depot / hub',
};

export function RouteOptimizer({ drivers, pendingDeliveries }: RouteOptimizerProps) {
  const [selectedDriver, setSelectedDriver] = useState<string>('');
  const [selectedDeliveries, setSelectedDeliveries] = useState<string[]>([]);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState<RouteOptimizationResult | null>(null);

  const availableDrivers = drivers.filter(d => d.status === 'available');

  const handleOptimize = async () => {
    if (!selectedDriver || selectedDeliveries.length === 0) return;

    setOptimizing(true);
    setResult(null);

    try {
      const stops = selectedDeliveries.map((id) => {
        const d = pendingDeliveries.find((x) => x.id === id);
        return {
          lat: d?.pickup_lat ?? DEFAULT_DEPOT.lat + 0.02,
          lng: d?.pickup_lng ?? DEFAULT_DEPOT.lng + 0.02,
          address: d?.pickup_address || 'Pickup',
          delivery_id: id,
        };
      });

      const res = await fetch('/api/routes/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ depot: DEFAULT_DEPOT, stops }),
      });

      if (!res.ok) throw new Error('Optimization failed');

      const data = await res.json();

      const mapped: RouteOptimizationResult = {
        originalDistance: data.originalDistanceKm ?? data.totalDistanceKm,
        optimizedDistance: data.totalDistanceKm,
        savings: data.savingsKm ?? 0,
        savingsPercentage: data.savingsPercentage ?? 0,
        estimatedDuration: data.estimatedMinutes ?? 0,
        waypoints: (data.waypoints || []).map(
          (w: {
            lat: number;
            lng: number;
            address: string;
            order: number;
            type: string;
            delivery_id?: string;
          }) => ({
            lat: w.lat,
            lng: w.lng,
            address: w.address,
            order: w.order,
            type: w.type === 'depot' ? 'depot' : 'pickup',
            delivery_id: w.delivery_id,
          })
        ),
      };

      setResult(mapped);
      toast.success('Route optimized');
    } catch (e) {
      console.error(e);
      toast.error('Could not optimize route');
    } finally {
      setOptimizing(false);
    }
  };

  const handleCreateRoute = async () => {
    if (!result) return;
    try {
      const res = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driver_id: selectedDriver,
          name: `Optimized ${new Date().toLocaleString()}`,
          optimized_path: result.waypoints,
          delivery_ids: selectedDeliveries,
          total_distance: result.optimizedDistance,
          estimated_time: result.estimatedDuration,
        }),
      });
      if (!res.ok) throw new Error('Failed to create route');
      toast.success('Route created and assigned');
      setResult(null);
      setSelectedDriver('');
      setSelectedDeliveries([]);
    } catch (e) {
      console.error(e);
      toast.error('Could not create route');
    }
  };

  const toggleDelivery = (deliveryId: string) => {
    setSelectedDeliveries(prev => 
      prev.includes(deliveryId)
        ? prev.filter(id => id !== deliveryId)
        : [...prev, deliveryId]
    );
    setResult(null); // Clear previous result when selection changes
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Configuration Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Route className="h-5 w-5" />
            Route Configuration
          </CardTitle>
          <CardDescription>
            Select a driver and deliveries to optimize the route
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Driver Selection */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Assign Driver
            </label>
            <Select value={selectedDriver} onValueChange={setSelectedDriver}>
              <SelectTrigger>
                <SelectValue placeholder="Select an available driver" />
              </SelectTrigger>
              <SelectContent>
                {availableDrivers.length === 0 ? (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">
                    No available drivers
                  </div>
                ) : (
                  availableDrivers.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.name} {driver.vehicle ? `(${driver.vehicle.plate_number})` : ''}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Delivery Selection */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Select Deliveries ({selectedDeliveries.length} selected)
            </label>
            <div className="space-y-2 max-h-64 overflow-y-auto border border-border rounded-lg p-2">
              {pendingDeliveries.length === 0 ? (
                <p className="text-sm text-muted-foreground p-4 text-center">
                  No pending deliveries available
                </p>
              ) : (
                pendingDeliveries.map((delivery) => (
                  <button
                    key={delivery.id}
                    onClick={() => toggleDelivery(delivery.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${
                      selectedDeliveries.includes(delivery.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      selectedDeliveries.includes(delivery.id)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-muted-foreground'
                    }`}>
                      {selectedDeliveries.includes(delivery.id) && (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{delivery.tracking_number}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {delivery.dropoff_address}
                      </p>
                    </div>
                    <Badge variant={delivery.priority === 'urgent' ? 'destructive' : delivery.priority === 'high' ? 'default' : 'secondary'}>
                      {delivery.priority}
                    </Badge>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Optimize Button */}
          <Button 
            className="w-full" 
            size="lg"
            disabled={!selectedDriver || selectedDeliveries.length === 0 || optimizing}
            onClick={handleOptimize}
          >
            {optimizing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Optimizing Route...
              </>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Optimize Route with AI
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Navigation className="h-5 w-5" />
            Optimization Results
          </CardTitle>
          <CardDescription>
            AI-calculated optimal route based on distance and time
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!result && !optimizing && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Route className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Select a driver and deliveries, then click optimize to see results
              </p>
            </div>
          )}

          {optimizing && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="relative">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
              </div>
              <p className="text-muted-foreground mt-4">
                AI is calculating the optimal route...
              </p>
              <Progress value={66} className="w-48 mt-4" />
            </div>
          )}

          {result && !optimizing && (
            <div className="space-y-6">
              {/* Savings Summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-accent/10 p-4 text-center">
                  <TrendingDown className="h-6 w-6 text-accent mx-auto mb-2" />
                  <p className="text-2xl font-bold text-accent">{result.savingsPercentage}%</p>
                  <p className="text-xs text-muted-foreground">Distance Saved</p>
                </div>
                <div className="rounded-lg bg-primary/10 p-4 text-center">
                  <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-primary">{result.estimatedDuration} min</p>
                  <p className="text-xs text-muted-foreground">Est. Duration</p>
                </div>
              </div>

              {/* Route Comparison */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Original Distance</span>
                  <span className="line-through">{result.originalDistance} km</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Optimized Distance</span>
                  <span className="font-semibold text-accent">{result.optimizedDistance} km</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Distance Saved</span>
                  <span className="font-semibold text-accent">{result.savings} km</span>
                </div>
              </div>

              {/* Route Waypoints */}
              <div>
                <h4 className="text-sm font-medium mb-3">Optimized Route Order</h4>
                <div className="space-y-2">
                  {result.waypoints.map((waypoint, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                        waypoint.type === 'depot'
                          ? 'bg-foreground text-background'
                          : waypoint.type === 'pickup'
                          ? 'bg-chart-3 text-white'
                          : 'bg-chart-1 text-white'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{waypoint.address}</p>
                        <p className="text-xs text-muted-foreground capitalize">{waypoint.type}</p>
                      </div>
                      {index < result.waypoints.length - 1 && (
                        <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Create Route Button */}
              <Button className="w-full" size="lg" onClick={handleCreateRoute}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Create & Assign Route
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

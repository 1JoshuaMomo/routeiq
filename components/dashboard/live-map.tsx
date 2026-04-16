'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Maximize2, 
  Minimize2, 
  Layers, 
  ZoomIn, 
  ZoomOut,
  Navigation,
  Truck,
  Package,
  MapPin
} from 'lucide-react';
import type { MapMarker } from '@/lib/types';

interface LiveMapProps {
  markers?: MapMarker[];
}

// Mock markers for demonstration
const mockMarkers: MapMarker[] = [
  { id: '1', type: 'driver', lat: 40.7128, lng: -74.006, label: 'Driver: John D.', status: 'busy', driverId: '1' },
  { id: '2', type: 'driver', lat: 40.7589, lng: -73.9851, label: 'Driver: Sarah M.', status: 'available', driverId: '2' },
  { id: '3', type: 'driver', lat: 40.7484, lng: -73.9857, label: 'Driver: Mike R.', status: 'busy', driverId: '3' },
  { id: '4', type: 'pickup', lat: 40.7614, lng: -73.9776, label: 'Pickup: 123 Main St', deliveryId: '101' },
  { id: '5', type: 'dropoff', lat: 40.7282, lng: -73.7949, label: 'Dropoff: 456 Oak Ave', deliveryId: '102' },
  { id: '6', type: 'depot', lat: 40.7425, lng: -74.0061, label: 'Main Depot' },
];

export function LiveMap({ markers = mockMarkers }: LiveMapProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [zoom, setZoom] = useState(12);

  // Count markers by type
  const driverCount = markers.filter(m => m.type === 'driver').length;
  const deliveryCount = markers.filter(m => m.type === 'pickup' || m.type === 'dropoff').length;

  return (
    <Card className={isFullscreen ? 'fixed inset-4 z-50' : ''}>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div className="flex items-center gap-4">
          <CardTitle className="text-lg">Live Fleet Map</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Truck className="h-3 w-3" />
              {driverCount} Drivers
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Package className="h-3 w-3" />
              {deliveryCount} Stops
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setZoom(z => Math.min(z + 1, 18))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setZoom(z => Math.max(z - 1, 5))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Layers className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className={`relative rounded-lg overflow-hidden bg-muted ${isFullscreen ? 'h-[calc(100vh-12rem)]' : 'h-[400px]'}`}>
          {/* Map placeholder with grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:50px_50px]" />
          
          {/* Simulated map background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
          
          {/* Map markers */}
          <div className="absolute inset-0 p-4">
            {markers.map((marker, index) => {
              // Position markers in a grid pattern for visualization
              const row = Math.floor(index / 3);
              const col = index % 3;
              const top = 15 + row * 30;
              const left = 15 + col * 30;
              
              return (
                <button
                  key={marker.id}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary rounded-full ${
                    selectedMarker?.id === marker.id ? 'scale-125 z-10' : ''
                  }`}
                  style={{ top: `${top}%`, left: `${left}%` }}
                  onClick={() => setSelectedMarker(marker)}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg ${
                      marker.type === 'driver'
                        ? marker.status === 'busy'
                          ? 'bg-accent text-accent-foreground'
                          : 'bg-primary text-primary-foreground'
                        : marker.type === 'depot'
                        ? 'bg-foreground text-background'
                        : marker.type === 'pickup'
                        ? 'bg-chart-3 text-white'
                        : 'bg-chart-1 text-white'
                    }`}
                  >
                    {marker.type === 'driver' ? (
                      <Truck className="h-5 w-5" />
                    ) : marker.type === 'depot' ? (
                      <Navigation className="h-5 w-5" />
                    ) : (
                      <MapPin className="h-5 w-5" />
                    )}
                  </div>
                  {/* Pulse effect for active drivers */}
                  {marker.type === 'driver' && marker.status === 'busy' && (
                    <span className="absolute inset-0 rounded-full bg-accent/40 animate-ping" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected marker info */}
          {selectedMarker && (
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-card rounded-lg shadow-lg border border-border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-card-foreground">{selectedMarker.label}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedMarker.type === 'driver' && selectedMarker.status && (
                      <Badge variant={selectedMarker.status === 'busy' ? 'default' : 'secondary'}>
                        {selectedMarker.status.replace('_', ' ')}
                      </Badge>
                    )}
                    {selectedMarker.type !== 'driver' && (
                      <span className="capitalize">{selectedMarker.type}</span>
                    )}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedMarker(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}

          {/* Zoom level indicator */}
          <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded px-2 py-1 text-xs text-muted-foreground">
            Zoom: {zoom}x
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

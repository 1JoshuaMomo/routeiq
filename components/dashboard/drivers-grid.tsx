'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Phone, 
  MapPin, 
  MoreHorizontal, 
  Truck, 
  Clock,
  Package,
  Navigation,
  User,
  Calendar,
} from 'lucide-react';
import type { Driver, DriverStatus } from '@/lib/types';

interface DriversGridProps {
  drivers: Driver[];
  onViewDetails?: (driver: Driver) => void;
  onAssignDelivery?: (driverId: string) => void;
}

const statusConfig: Record<
  DriverStatus,
  { label: string; color: string; bgColor: string }
> = {
  available: { label: 'Available', color: 'text-accent', bgColor: 'bg-accent/10' },
  busy: { label: 'On delivery', color: 'text-primary', bgColor: 'bg-primary/10' },
  on_break: { label: 'On break', color: 'text-chart-3', bgColor: 'bg-chart-3/10' },
  offline: { label: 'Offline', color: 'text-muted-foreground', bgColor: 'bg-muted' },
};

export function DriversGrid({ drivers, onViewDetails, onAssignDelivery }: DriversGridProps) {
  if (drivers.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-16">
        <User className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-foreground">No Drivers Found</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Add your first driver to get started
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {drivers.map((driver) => {
        const status = statusConfig[driver.status] || statusConfig.offline;
        const initials = driver.name.split(' ').map(n => n[0]).join('').toUpperCase();

        return (
          <Card key={driver.id} className="group hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-start justify-between pb-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-base">{driver.name}</CardTitle>
                  <Badge 
                    variant="outline" 
                    className={`${status.color} ${status.bgColor} border-transparent mt-1`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${status.color.replace('text-', 'bg-')}`} />
                    {status.label}
                  </Badge>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onViewDetails?.(driver)}>
                    <User className="mr-2 h-4 w-4" />
                    View Profile
                  </DropdownMenuItem>
                  {driver.status === 'available' && (
                    <DropdownMenuItem onClick={() => onAssignDelivery?.(driver.id)}>
                      <Package className="mr-2 h-4 w-4" />
                      Assign Delivery
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem>
                    <MapPin className="mr-2 h-4 w-4" />
                    Track Location
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Calendar className="mr-2 h-4 w-4" />
                    View Schedule
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Contact Info */}
              {driver.phone && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{driver.phone}</span>
                </div>
              )}

              {/* Vehicle */}
              {driver.vehicle && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Truck className="h-4 w-4" />
                  <span>
                    {[driver.vehicle.make, driver.vehicle.model]
                      .filter(Boolean)
                      .join(' ') || driver.vehicle.plate_number}
                  </span>
                </div>
              )}

              {/* Location */}
              {driver.current_lat && driver.current_lng && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Navigation className="h-4 w-4" />
                  <span className="truncate">
                    {driver.current_lat.toFixed(4)}, {driver.current_lng.toFixed(4)}
                  </span>
                </div>
              )}

              {/* Active Deliveries */}
              {driver.status === 'busy' && (
                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <Package className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">
                    {driver.active_deliveries || 1} active delivery
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => onViewDetails?.(driver)}
                >
                  View Details
                </Button>
                {driver.status === 'available' && (
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => onAssignDelivery?.(driver.id)}
                  >
                    Assign
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

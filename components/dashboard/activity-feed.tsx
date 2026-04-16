'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  MapPin,
  ArrowRight,
} from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'delivery_assigned' | 'delivery_started' | 'delivery_completed' | 'driver_break' | 'delay_alert' | 'route_optimized';
  title: string;
  description: string;
  timestamp: string;
  metadata?: {
    driverName?: string;
    deliveryId?: string;
    address?: string;
  };
}

// Mock activity data
const mockActivities: ActivityItem[] = [
  {
    id: '1',
    type: 'delivery_completed',
    title: 'Delivery Completed',
    description: 'Order #RIQ-ABC123 delivered successfully',
    timestamp: '2 min ago',
    metadata: { driverName: 'John Davis', address: '456 Oak Avenue' },
  },
  {
    id: '2',
    type: 'delivery_started',
    title: 'Delivery Started',
    description: 'Order #RIQ-DEF456 picked up',
    timestamp: '8 min ago',
    metadata: { driverName: 'Sarah Miller', deliveryId: 'RIQ-DEF456' },
  },
  {
    id: '3',
    type: 'delay_alert',
    title: 'Traffic Delay',
    description: 'Route affected by heavy traffic on Highway 101',
    timestamp: '15 min ago',
    metadata: { driverName: 'Mike Rodriguez' },
  },
  {
    id: '4',
    type: 'route_optimized',
    title: 'Route Optimized',
    description: 'AI rerouted 3 deliveries saving 12 minutes',
    timestamp: '22 min ago',
  },
  {
    id: '5',
    type: 'delivery_assigned',
    title: 'New Assignment',
    description: 'Order #RIQ-GHI789 assigned to driver',
    timestamp: '35 min ago',
    metadata: { driverName: 'Emily Chen', deliveryId: 'RIQ-GHI789' },
  },
  {
    id: '6',
    type: 'driver_break',
    title: 'Driver on Break',
    description: 'Driver started scheduled break',
    timestamp: '45 min ago',
    metadata: { driverName: 'Alex Johnson' },
  },
  {
    id: '7',
    type: 'delivery_completed',
    title: 'Delivery Completed',
    description: 'Order #RIQ-JKL012 delivered successfully',
    timestamp: '52 min ago',
    metadata: { driverName: 'John Davis', address: '789 Pine Street' },
  },
  {
    id: '8',
    type: 'delivery_started',
    title: 'Delivery Started',
    description: 'Order #RIQ-MNO345 picked up',
    timestamp: '1 hour ago',
    metadata: { driverName: 'Sarah Miller' },
  },
];

const getActivityIcon = (type: ActivityItem['type']) => {
  switch (type) {
    case 'delivery_completed':
      return <CheckCircle2 className="h-4 w-4 text-accent" />;
    case 'delivery_started':
      return <Truck className="h-4 w-4 text-primary" />;
    case 'delivery_assigned':
      return <Package className="h-4 w-4 text-chart-1" />;
    case 'delay_alert':
      return <AlertTriangle className="h-4 w-4 text-destructive" />;
    case 'driver_break':
      return <Clock className="h-4 w-4 text-muted-foreground" />;
    case 'route_optimized':
      return <MapPin className="h-4 w-4 text-chart-2" />;
    default:
      return <Package className="h-4 w-4" />;
  }
};

const getActivityBadge = (type: ActivityItem['type']) => {
  switch (type) {
    case 'delivery_completed':
      return <Badge className="bg-accent text-accent-foreground">Completed</Badge>;
    case 'delivery_started':
      return <Badge>In Transit</Badge>;
    case 'delay_alert':
      return <Badge variant="destructive">Alert</Badge>;
    default:
      return null;
  }
};

interface ActivityFeedProps {
  activities?: ActivityItem[];
}

export function ActivityFeed({ activities = mockActivities }: ActivityFeedProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg">Live Activity</CardTitle>
        <Badge variant="outline" className="text-xs">
          {activities.length} updates
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px] px-6">
          <div className="space-y-4 pb-6">
            {activities.map((activity, index) => (
              <div
                key={activity.id}
                className="relative flex gap-4"
              >
                {/* Timeline line */}
                {index < activities.length - 1 && (
                  <div className="absolute left-[15px] top-10 h-[calc(100%-8px)] w-px bg-border" />
                )}
                
                {/* Icon */}
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                  {getActivityIcon(activity.type)}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-medium text-foreground">{activity.title}</h4>
                    {getActivityBadge(activity.type)}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{activity.description}</p>
                  {activity.metadata && (
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                      {activity.metadata.driverName && (
                        <span className="flex items-center gap-1">
                          <Truck className="h-3 w-3" />
                          {activity.metadata.driverName}
                        </span>
                      )}
                      {activity.metadata.address && (
                        <>
                          <ArrowRight className="h-3 w-3" />
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {activity.metadata.address}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                  <span className="text-xs text-muted-foreground mt-1 block">{activity.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

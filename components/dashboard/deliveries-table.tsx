'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Truck, 
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Package,
} from 'lucide-react';
import type { Delivery, DeliveryStatus, RoutePriority } from '@/lib/types';

interface DeliveriesTableProps {
  deliveries: Delivery[];
  onAssign?: (deliveryId: string) => void;
  onViewDetails?: (delivery: Delivery) => void;
}

const statusConfig: Record<
  DeliveryStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: typeof Package }
> = {
  pending: { label: 'Pending', variant: 'secondary', icon: Clock },
  assigned: { label: 'Assigned', variant: 'outline', icon: Truck },
  picked_up: { label: 'Picked Up', variant: 'outline', icon: Package },
  in_transit: { label: 'In Transit', variant: 'default', icon: Truck },
  delivered: { label: 'Delivered', variant: 'default', icon: CheckCircle2 },
  failed: { label: 'Failed', variant: 'destructive', icon: XCircle },
  cancelled: { label: 'Cancelled', variant: 'secondary', icon: XCircle },
};

const priorityConfig: Record<RoutePriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'text-muted-foreground' },
  medium: { label: 'Medium', className: 'text-foreground' },
  high: { label: 'High', className: 'text-chart-3 font-medium' },
  urgent: { label: 'Urgent', className: 'text-destructive font-semibold' },
};

export function DeliveriesTable({ deliveries, onAssign, onViewDetails }: DeliveriesTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      delivery.tracking_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (delivery.customer_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      delivery.dropoff_address.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || delivery.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || delivery.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by tracking #, customer, or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="picked_up">Picked Up</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[140px]">
              <AlertTriangle className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tracking #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden md:table-cell">Destination</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">Priority</TableHead>
              <TableHead className="hidden lg:table-cell">Scheduled</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDeliveries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Package className="h-8 w-8 mb-2" />
                    <p>No deliveries found</p>
                    <p className="text-sm">Try adjusting your filters</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredDeliveries.map((delivery) => {
                const status =
                  statusConfig[delivery.status] || statusConfig.pending;
                const priority =
                  priorityConfig[delivery.priority] || priorityConfig.medium;
                const StatusIcon = status.icon;

                return (
                  <TableRow key={delivery.id}>
                    <TableCell>
                      <div className="font-mono text-sm font-medium">
                        {delivery.tracking_number}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{delivery.customer_name || '—'}</div>
                        {delivery.customer_phone && (
                          <div className="text-sm text-muted-foreground">
                            {delivery.customer_phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex items-center gap-2 max-w-[200px]">
                        <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span className="truncate text-sm">{delivery.dropoff_address}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={status.variant}
                        className={delivery.status === 'delivered' ? 'bg-accent text-accent-foreground' : ''}
                      >
                        <StatusIcon className="mr-1 h-3 w-3" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className={priority.className}>{priority.label}</span>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {delivery.scheduled_delivery_time
                          ? new Date(delivery.scheduled_delivery_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : 'Not scheduled'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => onViewDetails?.(delivery)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          {delivery.status === 'pending' && (
                            <DropdownMenuItem onClick={() => onAssign?.(delivery.id)}>
                              <Truck className="mr-2 h-4 w-4" />
                              Assign Driver
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem>
                            <MapPin className="mr-2 h-4 w-4" />
                            Track on Map
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredDeliveries.length} of {deliveries.length} deliveries
      </div>
    </div>
  );
}

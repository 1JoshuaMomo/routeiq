'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field';
import { Plus, Loader2 } from 'lucide-react';
import type { RoutePriority } from '@/lib/types';

interface NewDeliveryDialogProps {
  trigger?: React.ReactNode;
}

export function NewDeliveryDialog({ trigger }: NewDeliveryDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    pickup_address: '',
    dropoff_address: '',
    package_weight_kg: '',
    package_description: '',
    priority: 'medium' as RoutePriority,
    scheduled_pickup: '',
    scheduled_dropoff: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const extraNotes = [
        formData.package_weight_kg && `Weight: ${formData.package_weight_kg} kg`,
        formData.package_description && `Package: ${formData.package_description}`,
      ]
        .filter(Boolean)
        .join(' · ');
      const mergedNotes = [formData.notes, extraNotes].filter(Boolean).join('\n');

      const response = await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: formData.customer_name,
          customer_phone: formData.customer_phone,
          customer_email: formData.customer_email,
          pickup_address: formData.pickup_address,
          dropoff_address: formData.dropoff_address,
          priority: formData.priority,
          scheduled_pickup_time: formData.scheduled_pickup
            ? new Date(formData.scheduled_pickup).toISOString()
            : null,
          scheduled_delivery_time: formData.scheduled_dropoff
            ? new Date(formData.scheduled_dropoff).toISOString()
            : null,
          notes: mergedNotes || null,
        }),
      });

      if (!response.ok) throw new Error('Failed to create delivery');

      setOpen(false);
      setFormData({
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        pickup_address: '',
        dropoff_address: '',
        package_weight_kg: '',
        package_description: '',
        priority: 'medium',
        scheduled_pickup: '',
        scheduled_dropoff: '',
        notes: '',
      });
      router.refresh();
    } catch (error) {
      console.error('Error creating delivery:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Delivery
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Delivery</DialogTitle>
          <DialogDescription>
            Enter the delivery details. A tracking number will be automatically generated.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 py-4">
            {/* Customer Information */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Customer Information</h4>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="customer_name">Customer Name *</FieldLabel>
                    <Input
                      id="customer_name"
                      value={formData.customer_name}
                      onChange={(e) => updateField('customer_name', e.target.value)}
                      placeholder="John Smith"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="customer_phone">Phone</FieldLabel>
                    <Input
                      id="customer_phone"
                      type="tel"
                      value={formData.customer_phone}
                      onChange={(e) => updateField('customer_phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="customer_email">Email</FieldLabel>
                  <Input
                    id="customer_email"
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => updateField('customer_email', e.target.value)}
                    placeholder="john@example.com"
                  />
                </Field>
              </FieldGroup>
            </div>

            {/* Addresses */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Pickup & Dropoff</h4>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="pickup_address">Pickup Address *</FieldLabel>
                  <Input
                    id="pickup_address"
                    value={formData.pickup_address}
                    onChange={(e) => updateField('pickup_address', e.target.value)}
                    placeholder="123 Warehouse St, City, State 12345"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="dropoff_address">Dropoff Address *</FieldLabel>
                  <Input
                    id="dropoff_address"
                    value={formData.dropoff_address}
                    onChange={(e) => updateField('dropoff_address', e.target.value)}
                    placeholder="456 Customer Ave, City, State 12345"
                    required
                  />
                </Field>
              </FieldGroup>
            </div>

            {/* Package Details */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Package Details</h4>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="package_weight_kg">Weight (kg)</FieldLabel>
                    <Input
                      id="package_weight_kg"
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.package_weight_kg}
                      onChange={(e) => updateField('package_weight_kg', e.target.value)}
                      placeholder="5.5"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="priority">Priority *</FieldLabel>
                    <Select 
                      value={formData.priority} 
                      onValueChange={(value) => updateField('priority', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="package_description">Description</FieldLabel>
                  <Input
                    id="package_description"
                    value={formData.package_description}
                    onChange={(e) => updateField('package_description', e.target.value)}
                    placeholder="Electronics, fragile items, etc."
                  />
                </Field>
              </FieldGroup>
            </div>

            {/* Scheduling */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Scheduling</h4>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="scheduled_pickup">Scheduled Pickup</FieldLabel>
                    <Input
                      id="scheduled_pickup"
                      type="datetime-local"
                      value={formData.scheduled_pickup}
                      onChange={(e) => updateField('scheduled_pickup', e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="scheduled_dropoff">Scheduled Dropoff</FieldLabel>
                    <Input
                      id="scheduled_dropoff"
                      type="datetime-local"
                      value={formData.scheduled_dropoff}
                      onChange={(e) => updateField('scheduled_dropoff', e.target.value)}
                    />
                  </Field>
                </div>
              </FieldGroup>
            </div>

            {/* Notes */}
            <Field>
              <FieldLabel htmlFor="notes">Notes</FieldLabel>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Special instructions, gate codes, etc."
                rows={3}
              />
            </Field>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Delivery'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { NextRequest, NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockCreateDelivery, mockListDeliveries } from '@/lib/mock-data';

function mapPriority(p: string | undefined): string {
  if (!p || p === 'normal') return 'medium';
  if (['urgent', 'high', 'medium', 'low'].includes(p)) return p;
  return 'medium';
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockListDeliveries(status || undefined));
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let query = supabase
      .from('deliveries')
      .select(`
        *,
        assignment:assignments(*, driver:drivers(*))
      `)
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching deliveries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deliveries' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockCreateDelivery(body), { status: 201 });
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const trackingNumber = `RIQ-${Date.now().toString(36).toUpperCase()}`;

    const { data, error } = await supabase
      .from('deliveries')
      .insert({
        tracking_number: trackingNumber,
        customer_name: body.customer_name || null,
        customer_phone: body.customer_phone || null,
        customer_email: body.customer_email || null,
        pickup_address: body.pickup_address,
        dropoff_address: body.dropoff_address,
        pickup_lat: body.pickup_lat ?? null,
        pickup_lng: body.pickup_lng ?? null,
        dropoff_lat: body.dropoff_lat ?? null,
        dropoff_lng: body.dropoff_lng ?? null,
        priority: mapPriority(body.priority),
        scheduled_pickup_time: body.scheduled_pickup_time || body.scheduled_pickup || null,
        scheduled_delivery_time: body.scheduled_delivery_time || body.scheduled_dropoff || null,
        notes: body.notes || null,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    await supabase.from('delivery_logs').insert({
      delivery_id: data.id,
      status: 'created',
      message: 'Delivery created',
      metadata: { created_by: user.id },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error creating delivery:', error);
    return NextResponse.json(
      { error: 'Failed to create delivery' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockCreateRoute, mockListRoutes } from '@/lib/mock-data';

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockListRoutes());
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('routes')
      .select('*, driver:drivers(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching routes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch routes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockCreateRoute(body), { status: 201 });
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const optimizedPath = body.optimized_path ?? body.waypoints ?? [];
    const stops = body.stops ?? body.delivery_ids ?? [];

    const { data, error } = await supabase
      .from('routes')
      .insert({
        driver_id: body.driver_id,
        name: body.name || null,
        optimized_path: optimizedPath,
        stops: Array.isArray(stops) ? stops : [],
        total_distance: body.total_distance ?? body.total_distance_km ?? null,
        estimated_time: body.estimated_time ?? body.total_duration_min ?? null,
        status: body.status || 'planned',
        optimization_score: body.optimization_score ?? null,
      })
      .select('*, driver:drivers(*)')
      .single();

    if (error) throw error;

    await supabase
      .from('drivers')
      .update({ status: 'busy', updated_at: new Date().toISOString() })
      .eq('id', body.driver_id);

    const deliveryIds: string[] = Array.isArray(body.delivery_ids)
      ? body.delivery_ids
      : [];

    if (deliveryIds.length > 0) {
      const rows = deliveryIds.map((deliveryId: string) => ({
        delivery_id: deliveryId,
        driver_id: body.driver_id,
        assigned_by: 'manual',
        status: 'active',
      }));

      await supabase.from('assignments').insert(rows);

      await supabase
        .from('deliveries')
        .update({ status: 'assigned', updated_at: new Date().toISOString() })
        .in('id', deliveryIds);
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error creating route:', error);
    return NextResponse.json(
      { error: 'Failed to create route' },
      { status: 500 }
    );
  }
}

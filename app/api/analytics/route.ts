import { NextRequest, NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockAnalytics } from '@/lib/mock-data';

export async function GET(request: NextRequest) {
  try {
    const period = request.nextUrl.searchParams.get('period') || 'day';
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockAnalytics(period));
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { count: activeDeliveries } = await supabase
      .from('deliveries')
      .select('*', { count: 'exact', head: true })
      .in('status', ['assigned', 'picked_up', 'in_transit']);

    const { data: delayed } = await supabase
      .from('deliveries')
      .select('id')
      .eq('risk_level', 'high')
      .in('status', ['assigned', 'picked_up', 'in_transit']);

    const { data: snapshot } = await supabase
      .from('analytics_snapshots')
      .select('*')
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle();

    const efficiency =
      snapshot?.efficiency_rate != null
        ? Number(snapshot.efficiency_rate)
        : 92;

    return NextResponse.json({
      period,
      overview: {
        activeDeliveries: activeDeliveries ?? 0,
        delayedDeliveries: delayed?.length ?? 0,
        efficiencyPercent: efficiency,
        onTimePercent: efficiency,
        averageDeliveryTime:
          snapshot?.average_delivery_time != null
            ? Number(snapshot.average_delivery_time)
            : 32,
        totalDistance:
          snapshot?.total_distance != null
            ? Number(snapshot.total_distance)
            : 0,
      },
    });
  } catch (error) {
    console.error('analytics error', error);
    return NextResponse.json(
      { error: 'Failed to load analytics' },
      { status: 500 }
    );
  }
}

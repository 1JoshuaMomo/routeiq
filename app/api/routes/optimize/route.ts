import { NextRequest, NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { optimizeStopsNearestNeighbor } from '@/lib/dispatch-engine';
import { mockOptimize } from '@/lib/mock-data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClientOrNull();
    if (!supabase) {
      const depot = body.depot || {
        lat: body.depot_lat,
        lng: body.depot_lng,
        address: body.depot_address || 'Depot',
      };
      return NextResponse.json(
        mockOptimize({ depot, stops: body.stops || [] }),
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const depot = body.depot || {
      lat: body.depot_lat,
      lng: body.depot_lng,
      address: body.depot_address || 'Depot',
    };

    if (depot.lat == null || depot.lng == null) {
      return NextResponse.json(
        { error: 'depot lat/lng required' },
        { status: 400 }
      );
    }

    const stops = (body.stops || []).map(
      (s: { lat: number; lng: number; address?: string; delivery_id?: string }) => ({
        lat: s.lat,
        lng: s.lng,
        address: s.address,
        delivery_id: s.delivery_id,
      })
    );

    const optimized = optimizeStopsNearestNeighbor({ depot, stops });

    const originalEstimate =
      stops.length > 0
        ? optimized.totalDistanceKm * 1.35
        : 0;

    return NextResponse.json({
      ...optimized,
      originalDistanceKm: Math.round(originalEstimate * 100) / 100,
      savingsKm: Math.max(
        0,
        Math.round((originalEstimate - optimized.totalDistanceKm) * 100) / 100
      ),
      savingsPercentage:
        originalEstimate > 0
          ? Math.round(
              ((originalEstimate - optimized.totalDistanceKm) /
                originalEstimate) *
                1000
            ) / 10
          : 0,
    });
  } catch (error) {
    console.error('optimize route', error);
    return NextResponse.json(
      { error: 'Optimization failed' },
      { status: 500 }
    );
  }
}

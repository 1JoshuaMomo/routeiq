import { NextRequest, NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockCreateVehicle, mockListVehicles } from '@/lib/mock-data';

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockListVehicles());
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('plate_number');

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vehicles' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockCreateVehicle(body), { status: 201 });
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('vehicles')
      .insert({
        driver_id: body.driver_id ?? null,
        type: body.type || 'van',
        plate_number: body.plate_number,
        capacity: body.capacity ?? body.capacity_kg ?? 100,
        make: body.make || null,
        model: body.model || null,
        year: body.year || null,
        status: body.status || 'active',
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error creating vehicle:', error);
    return NextResponse.json(
      { error: 'Failed to create vehicle' },
      { status: 500 }
    );
  }
}

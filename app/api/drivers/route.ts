import { NextRequest, NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockCreateDriver, mockListDrivers } from '@/lib/mock-data';

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockListDrivers());
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('drivers')
      .select('*, vehicle:vehicles(*)')
      .order('name');

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching drivers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch drivers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockCreateDriver(body), { status: 201 });
    }
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('drivers')
      .insert({
        user_id: body.user_id || user.id,
        name: body.name,
        email: body.email || null,
        phone: body.phone || null,
        status: body.status || 'available',
      })
      .select('*, vehicle:vehicles(*)')
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error creating driver:', error);
    return NextResponse.json(
      { error: 'Failed to create driver' },
      { status: 500 }
    );
  }
}

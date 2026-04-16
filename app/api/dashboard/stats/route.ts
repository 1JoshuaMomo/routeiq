import { NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { getDashboardKPIs } from '@/lib/database';
import { mockDashboardStats } from '@/lib/mock-data';

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockDashboardStats());
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stats = await getDashboardKPIs();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('dashboard stats', error);
    return NextResponse.json(
      { error: 'Failed to load stats' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockLiveOpsOverview } from '@/lib/mock-data';

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockLiveOpsOverview());
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json(mockLiveOpsOverview());
  } catch (error) {
    console.error('live-ops overview error', error);
    return NextResponse.json(
      { error: 'Failed to load live ops overview' },
      { status: 500 },
    );
  }
}

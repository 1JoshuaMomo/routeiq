import { NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockBillingOverview } from '@/lib/mock-data';

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockBillingOverview());
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json(mockBillingOverview());
  } catch (error) {
    console.error('billing overview error', error);
    return NextResponse.json(
      { error: 'Failed to load billing overview' },
      { status: 500 },
    );
  }
}

import { NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { runAutoDispatch } from '@/lib/dispatch-engine';
import { mockAutoAssign } from '@/lib/mock-data';

export async function POST() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(mockAutoAssign());
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await runAutoDispatch(supabase);
    return NextResponse.json(result);
  } catch (error) {
    console.error('auto-assign', error);
    return NextResponse.json(
      { error: 'Auto-dispatch failed' },
      { status: 500 }
    );
  }
}

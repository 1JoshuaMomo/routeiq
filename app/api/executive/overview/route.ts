import { NextResponse } from 'next/server';
import { createClientOrNull } from '@/lib/supabase/server';
import { mockAnalytics, mockDashboardStats } from '@/lib/mock-data';

function buildMockExecutive() {
  const stats = mockDashboardStats();
  const analytics = mockAnalytics('month').overview;
  return {
    kpis: {
      mrr: 84200,
      grossMargin: 67.8,
      deliverySuccessRate: analytics.onTimePercent,
      activeAccounts: 38,
      expansionPipeline: 19,
      churnRiskAccounts: 3,
    },
    unitEconomics: {
      costPerDelivery: 5.21,
      revenuePerDelivery: 12.73,
      contributionMargin: 7.52,
      fuelCostTrend: -8.4,
    },
    weeklyPerformance: [
      { week: 'W1', deliveries: 1842, onTime: 93.4, revenue: 17240 },
      { week: 'W2', deliveries: 1960, onTime: 94.1, revenue: 18500 },
      { week: 'W3', deliveries: 2052, onTime: 95.0, revenue: 19480 },
      { week: 'W4', deliveries: 2128, onTime: 95.2, revenue: 20510 },
    ],
    topAccounts: [
      { name: 'Acme Health', deliveries: 480, sla: 98.1, mrr: 12800 },
      { name: 'MediFast', deliveries: 392, sla: 97.4, mrr: 11100 },
      { name: 'BlueRx', deliveries: 365, sla: 96.8, mrr: 9800 },
    ],
    ops: stats,
  };
}

export async function GET() {
  try {
    const supabase = await createClientOrNull();
    if (!supabase) {
      return NextResponse.json(buildMockExecutive());
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // In full Supabase mode we still return structured response;
    // can be replaced by SQL/RPC aggregates later.
    return NextResponse.json(buildMockExecutive());
  } catch (error) {
    console.error('executive overview error', error);
    return NextResponse.json(
      { error: 'Failed to load executive overview' },
      { status: 500 },
    );
  }
}

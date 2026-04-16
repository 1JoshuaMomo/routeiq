'use client';

import useSWR from 'swr';
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { InlineSpinner } from '@/components/ui/loading-states';
import { StatsCard } from '@/components/ui/stats-card';
import { Crown, TrendingUp, ShieldCheck, AlertTriangle, Coins, Users } from 'lucide-react';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch executive overview');
  return res.json();
};

export default function ExecutivePage() {
  const { data, isLoading, error } = useSWR('/api/executive/overview', fetcher, {
    refreshInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <InlineSpinner size="lg" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="py-20 text-center text-muted-foreground">
          Failed to load executive view.
        </CardContent>
      </Card>
    );
  }

  const kpis = data.kpis;
  const unit = data.unitEconomics;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="gradient-text text-3xl font-semibold tracking-tight">
            Executive Command Center
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Revenue, risk, and operational efficiency in one board-level view.
          </p>
        </div>
        <Badge className="gap-1.5 rounded-full px-3 py-1.5 text-sm">
          <Crown className="h-4 w-4" />
          Board View
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="MRR" value={kpis.mrr} format="currency" icon={Coins} />
        <StatsCard
          title="Gross Margin"
          value={kpis.grossMargin}
          format="percent"
          icon={TrendingUp}
        />
        <StatsCard
          title="Active Accounts"
          value={kpis.activeAccounts}
          format="number"
          icon={Users}
        />
        <StatsCard
          title="Churn Risk"
          value={kpis.churnRiskAccounts}
          format="number"
          icon={AlertTriangle}
          description="Accounts flagged"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Revenue & Delivery Trend</CardTitle>
            <CardDescription>Momentum across the current month</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.weeklyPerformance}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-40" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" strokeWidth={3} stroke="hsl(var(--primary))" />
                <Line type="monotone" dataKey="deliveries" strokeWidth={3} stroke="hsl(var(--accent))" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unit Economics</CardTitle>
            <CardDescription>Per-delivery margin indicators</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="text-sm text-muted-foreground">Contribution Margin</p>
              <p className="text-2xl font-semibold">${unit.contributionMargin.toFixed(2)}</p>
              <Progress value={(unit.contributionMargin / unit.revenuePerDelivery) * 100} className="mt-2" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border p-3">
                <p className="text-muted-foreground">Cost / delivery</p>
                <p className="text-lg font-medium">${unit.costPerDelivery.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-muted-foreground">Revenue / delivery</p>
                <p className="text-lg font-medium">${unit.revenuePerDelivery.toFixed(2)}</p>
              </div>
            </div>
            <div className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
              Fuel cost trend improved by {Math.abs(unit.fuelCostTrend).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Accounts by MRR</CardTitle>
            <CardDescription>Enterprise growth concentration</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topAccounts}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="mrr" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SLA Readiness</CardTitle>
            <CardDescription>Account-level service confidence</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.topAccounts.map((acc: { name: string; sla: number; deliveries: number; mrr: number }) => (
              <div key={acc.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{acc.name}</span>
                  <span className="text-muted-foreground">{acc.sla.toFixed(1)}% SLA</span>
                </div>
                <Progress value={acc.sla} />
              </div>
            ))}
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <div className="mb-1 flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Enterprise posture
              </div>
              <p className="text-muted-foreground">
                SLA, margin, and account expansion all above target this cycle.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

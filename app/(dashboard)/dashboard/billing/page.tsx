'use client';

import useSWR from 'swr';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from '@/components/ui/stats-card';
import { CreditCard, Receipt, Wallet, TrendingUp } from 'lucide-react';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch billing overview');
  return res.json();
};

export default function BillingPage() {
  const { data } = useSWR('/api/billing/overview', fetcher, {
    refreshInterval: 60000,
  });

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Billing & Revenue</h1>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Billing & Revenue</h1>
        <p className="mt-1 text-muted-foreground">
          Subscription performance, invoices, and collection health.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="MRR" value={data.mrr} format="currency" icon={Wallet} />
        <StatsCard title="ARR" value={data.arr} format="currency" icon={TrendingUp} />
        <StatsCard title="Overdue Invoices" value={data.overdueInvoices} icon={Receipt} />
        <StatsCard
          title="Collection Rate"
          value={data.collectionRate}
          format="percent"
          icon={CreditCard}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue Trend</CardTitle>
            <CardDescription>Last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyRevenueTrend}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>Latest invoice activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentInvoices.map((inv: { id: string; customer: string; amount: number; status: string }) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div>
                  <p className="font-medium">{inv.id}</p>
                  <p className="text-sm text-muted-foreground">{inv.customer}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={inv.status === 'overdue' ? 'destructive' : inv.status === 'paid' ? 'default' : 'secondary'}
                    className="capitalize"
                  >
                    {inv.status}
                  </Badge>
                  <span className="text-sm font-semibold">${inv.amount.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

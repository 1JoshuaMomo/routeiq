'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InlineSpinner } from '@/components/ui/loading-states';
import { Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export function AutoDispatchPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<{
    assigned: { delivery_id: string; driver_id: string }[];
    skipped: { delivery_id: string; reason: string }[];
  } | null>(null);

  const run = async () => {
    setLoading(true);
    setLastResult(null);
    try {
      const res = await fetch('/api/dispatch/auto-assign', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Dispatch failed');
      setLastResult(data);
      toast.success(
        `Assigned ${data.assigned?.length ?? 0} delivery(s); skipped ${data.skipped?.length ?? 0}`
      );
      router.refresh();
    } catch (e) {
      console.error(e);
      toast.error('Auto-dispatch could not complete');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Zap className="h-6 w-6 text-primary animate-pulse-glow" />
          AI auto-dispatch
        </CardTitle>
        <CardDescription>
          Matches pending deliveries to the nearest available drivers using GPS,
          priority, and workload. Runs server-side against your Supabase data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          size="lg"
          className="w-full sm:w-auto glow-primary"
          onClick={run}
          disabled={loading}
        >
          {loading ? (
            <>
              <InlineSpinner className="mr-2" />
              Dispatching…
            </>
          ) : (
            <>
              <Zap className="mr-2 h-4 w-4" />
              Run auto-assign now
            </>
          )}
        </Button>

        {lastResult && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-card/80 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Assigned ({lastResult.assigned.length})
              </div>
              <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs text-muted-foreground custom-scrollbar">
                {lastResult.assigned.length === 0 && <li>None</li>}
                {lastResult.assigned.map((a) => (
                  <li key={a.delivery_id}>
                    {a.delivery_id.slice(0, 8)}… → driver {a.driver_id.slice(0, 8)}…
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-border bg-card/80 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400">
                <AlertCircle className="h-4 w-4" />
                Skipped ({lastResult.skipped.length})
              </div>
              <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs text-muted-foreground custom-scrollbar">
                {lastResult.skipped.length === 0 && <li>None</li>}
                {lastResult.skipped.map((s) => (
                  <li key={s.delivery_id}>
                    {s.delivery_id.slice(0, 8)}… — {s.reason}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

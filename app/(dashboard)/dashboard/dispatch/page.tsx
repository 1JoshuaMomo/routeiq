import { AutoDispatchPanel } from '@/components/dashboard/auto-dispatch-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, Radar, Shield } from 'lucide-react';

export default function DispatchPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight gradient-text">
          AI dispatch engine
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Production-style assignment pipeline: pending jobs, available drivers with
          coordinates, nearest-neighbor scoring, then inserts into assignments and
          delivery logs.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="card-hover">
          <CardHeader className="pb-2">
            <Brain className="h-8 w-8 text-primary" />
            <CardTitle className="text-base">Heuristic core</CardTitle>
            <CardDescription>
              Distance + workload blend, priority ordering (urgent first).
            </CardDescription>
          </CardHeader>
        </Card>
        <Card className="card-hover">
          <CardHeader className="pb-2">
            <Radar className="h-8 w-8 text-accent" />
            <CardTitle className="text-base">Live data</CardTitle>
            <CardDescription>
              Reads/writes Supabase tables your dashboard already uses.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card className="card-hover">
          <CardHeader className="pb-2">
            <Shield className="h-8 w-8 text-chart-4" />
            <CardTitle className="text-base">Auth protected</CardTitle>
            <CardDescription>
              API routes require a signed-in session via Supabase cookies.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <AutoDispatchPanel />

      <Card className="dot-pattern border-dashed">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            Requirements for best results
            <Badge variant="outline">Ops</Badge>
          </CardTitle>
          <CardDescription>
            Drivers need <code className="text-xs">status = available</code>,{' '}
            <code className="text-xs">current_lat</code> /{' '}
            <code className="text-xs">current_lng</code> set. Deliveries need{' '}
            <code className="text-xs">pickup_lat</code> /{' '}
            <code className="text-xs">pickup_lng</code> for distance math.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          After assignment, drivers move to <strong>busy</strong> until you clear
          them in the Drivers or Fleet views.
        </CardContent>
      </Card>
    </div>
  );
}

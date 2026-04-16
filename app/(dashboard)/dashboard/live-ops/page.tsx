'use client';

import useSWR from 'swr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, AlertTriangle, Navigation, Timer } from 'lucide-react';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch live ops');
  return res.json();
};

function priorityVariant(priority: string): 'secondary' | 'default' | 'destructive' {
  if (priority === 'urgent') return 'destructive';
  if (priority === 'high') return 'default';
  return 'secondary';
}

export default function LiveOpsPage() {
  const { data } = useSWR('/api/live-ops/overview', fetcher, {
    refreshInterval: 12000,
  });

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Live Ops</h1>
      </div>
    );
  }

  const lanes = [
    { key: 'incoming', title: 'Incoming', icon: Activity },
    { key: 'dispatching', title: 'Dispatching', icon: Navigation },
    { key: 'inTransit', title: 'In Transit', icon: Timer },
    { key: 'exception', title: 'Exceptions', icon: AlertTriangle },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Live Ops</h1>
        <p className="mt-1 text-muted-foreground">
          Realtime operations board for dispatchers and control teams.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {lanes.map((lane) => (
          <Card key={lane.key}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <lane.icon className="h-4 w-4" />
                {lane.title}
              </CardTitle>
              <CardDescription>
                {(data.queues[lane.key] || []).length} items
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(data.queues[lane.key] || []).length === 0 && (
                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                  No items
                </div>
              )}
              {(data.queues[lane.key] || []).map(
                (job: { id: string; title: string; city: string; priority: string }) => (
                  <div key={job.id} className="rounded-lg border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{job.title}</p>
                      <Badge variant={priorityVariant(job.priority)} className="capitalize">
                        {job.priority}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{job.city}</p>
                  </div>
                ),
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Operational Event Stream</CardTitle>
          <CardDescription>Most recent platform events</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.stream.map((event: { at: string; type: string; text: string }, idx: number) => (
            <div key={`${event.at}-${idx}`} className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
              <Badge variant="outline" className="capitalize">
                {event.type}
              </Badge>
              <span className="text-sm">{event.text}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {new Date(event.at).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

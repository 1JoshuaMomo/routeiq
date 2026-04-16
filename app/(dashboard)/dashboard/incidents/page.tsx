import { createClientOrNull } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';

export default async function IncidentsPage() {
  const supabase = await createClientOrNull();
  let incidents: {
    id: string;
    title: string;
    type: string;
    severity: string;
    status: string;
    created_at: string;
  }[] = [];

  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('incidents')
        .select('id, title, type, severity, status, created_at')
        .order('created_at', { ascending: false })
        .limit(40);
      if (!error && data) incidents = data;
    }
  } catch {
    incidents = [];
  }

  const sevColor = (s: string) => {
    if (s === 'critical') return 'destructive';
    if (s === 'high') return 'default';
    return 'secondary';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Incidents & exceptions</h1>
        <p className="text-muted-foreground mt-1">
          Operational issues linked to deliveries and drivers.
        </p>
      </div>

      {incidents.length === 0 ? (
        <Card className="border-amber-500/30">
          <CardContent className="py-16 text-center text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-amber-500/80" />
            <p>No incidents loaded. Ensure extended tables exist and RLS allows read.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <Card key={inc.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                <div>
                  <CardTitle className="text-base">{inc.title}</CardTitle>
                  <CardDescription className="capitalize">
                    {inc.type.replace(/_/g, ' ')}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={sevColor(inc.severity)}>{inc.severity}</Badge>
                  <Badge variant="outline">{inc.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {new Date(inc.created_at).toLocaleString()}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

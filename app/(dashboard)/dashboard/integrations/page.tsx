import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plug, Webhook, Key, Cloud } from 'lucide-react';

const integrations = [
  {
    name: 'Supabase',
    role: 'Auth, Postgres, Realtime',
    status: 'Connected',
    icon: Cloud,
  },
  {
    name: 'REST APIs',
    role: 'Deliveries, drivers, vehicles, routes, dispatch',
    status: 'Active',
    icon: Plug,
  },
  {
    name: 'Webhooks',
    role: 'Extended schema: outbound events (002)',
    status: 'Configure in DB',
    icon: Webhook,
  },
  {
    name: 'API keys',
    role: 'Per-user hashed keys in api_keys table',
    status: 'Optional',
    icon: Key,
  },
];

export default function IntegrationsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Integrations</h1>
        <p className="text-muted-foreground mt-1">
          Stack map for operators: what ships by default vs what you configure in
          Supabase.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {integrations.map((item) => (
          <Card key={item.name} className="glass-dark border-border/60">
            <CardHeader className="flex flex-row items-start gap-4">
              <div className="rounded-lg bg-primary/10 p-3">
                <item.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <Badge>{item.status}</Badge>
                </div>
                <CardDescription>{item.role}</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Button variant="outline" size="sm" disabled>
                Manage (wire to settings)
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">External CDNs & libraries</CardTitle>
          <CardDescription>
            UI uses Next.js + Tailwind + Radix + Recharts + Lucide + Sonner (bundled).
            Add Google Maps by setting <code className="text-xs">NEXT_PUBLIC_MAPS_KEY</code> and
            loading the JS API in a client map component when you are ready.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

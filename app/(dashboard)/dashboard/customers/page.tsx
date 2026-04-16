import { createClientOrNull } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Mail, MapPin } from 'lucide-react';

export default async function CustomersPage() {
  const supabase = await createClientOrNull();
  let rows: {
    id: string;
    name: string;
    email: string | null;
    company: string | null;
    city: string | null;
    tier: string | null;
  }[] = [];

  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('customers')
        .select('id, name, email, company, city, tier')
        .order('name')
        .limit(60);
      if (!error && data) rows = data;
    }
  } catch {
    rows = [];
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Customers</h1>
        <p className="text-muted-foreground mt-1">
          CRM-style directory (extended schema <code className="text-xs">002_extended_tables</code>
          ).
        </p>
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-4 opacity-40" />
            <p>No customers found. Run extended SQL migration or add rows in Supabase.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => (
            <Card key={c.id} className="animate-scale-in">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{c.name}</CardTitle>
                  {c.tier && (
                    <Badge variant="outline" className="capitalize">
                      {c.tier}
                    </Badge>
                  )}
                </div>
                {c.company && (
                  <CardDescription>{c.company}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                {c.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {c.email}
                  </div>
                )}
                {c.city && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {c.city}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

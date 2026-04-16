import { redirect } from 'next/navigation';
import {
  createClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { DashboardSidebar } from '@/components/dashboard/sidebar';
import { DashboardHeader } from '@/components/dashboard/header';
import type { User } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const devPreviewUser = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'dev-preview@local.invalid',
  app_metadata: {},
  user_metadata: { full_name: 'Local preview' },
  aud: 'authenticated',
  created_at: new Date().toISOString(),
} as User;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex h-screen flex-col bg-background">
        <div className="shrink-0 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-sm text-amber-950 dark:text-amber-100">
          Supabase env not set — dashboard runs in preview mode. Copy{' '}
          <code className="rounded bg-muted px-1">env.example</code> to{' '}
          <code className="rounded bg-muted px-1">.env.local</code> and add your
          project URL and anon key.
        </div>
        <div className="flex min-h-0 flex-1">
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <DashboardHeader user={devPreviewUser} supabaseConfigured={false} />
            <main className="flex-1 overflow-y-auto p-6">{children}</main>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <DashboardHeader user={user} supabaseConfigured />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

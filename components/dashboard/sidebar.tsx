'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Truck,
  Package,
  Route,
  BarChart3,
  Users,
  Settings,
  HelpCircle,
  Zap,
  Building2,
  AlertTriangle,
  Plug,
  Crown,
  Radar,
  CreditCard,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'AI Dispatch', href: '/dashboard/dispatch', icon: Zap },
  { name: 'Deliveries', href: '/dashboard/deliveries', icon: Package },
  { name: 'Drivers', href: '/dashboard/drivers', icon: Users },
  { name: 'Fleet', href: '/dashboard/fleet', icon: Truck },
  { name: 'Routes', href: '/dashboard/routes', icon: Route },
  { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { name: 'Live Ops', href: '/dashboard/live-ops', icon: Radar },
  { name: 'Executive', href: '/dashboard/executive', icon: Crown },
  { name: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { name: 'Customers', href: '/dashboard/customers', icon: Building2 },
  { name: 'Incidents', href: '/dashboard/incidents', icon: AlertTriangle },
  { name: 'Integrations', href: '/dashboard/integrations', icon: Plug },
];

const secondaryNavigation = [
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  { name: 'Help', href: '/dashboard/help', icon: HelpCircle },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 flex-col bg-sidebar border-r border-sidebar-border">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-sidebar-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
          <Truck className="h-5 w-5 text-sidebar-primary-foreground" />
        </div>
        <span className="text-xl font-semibold text-sidebar-foreground">RouteIQ</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="my-6 h-px bg-sidebar-border" />

        <ul className="space-y-1">
          {secondaryNavigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 pb-6">
        <div className="rounded-lg bg-sidebar-accent/30 p-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs font-medium text-sidebar-foreground">System Online</span>
          </div>
          <p className="mt-2 text-xs text-sidebar-foreground/60">
            Dispatch engine & realtime sync operational
          </p>
        </div>
      </div>
    </aside>
  );
}

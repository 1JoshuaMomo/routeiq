'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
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
  Menu,
  Zap,
  Warehouse,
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

export function MobileSidebarNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const linkCls = (href: string) =>
    cn(
      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
      pathname === href ||
        (href !== '/dashboard' && pathname.startsWith(href))
        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
    );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 bg-sidebar p-0 text-sidebar-foreground">
        <SheetHeader className="border-b border-sidebar-border p-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-sidebar-foreground">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
              <Truck className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            RouteIQ
          </SheetTitle>
        </SheetHeader>
        <nav className="flex max-h-[calc(100vh-8rem)] flex-col gap-1 overflow-y-auto p-4 custom-scrollbar">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={linkCls(item.href)}
              onClick={() => setOpen(false)}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.name}
            </Link>
          ))}
          <div className="my-4 h-px bg-sidebar-border" />
          {secondaryNavigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={linkCls(item.href)}
              onClick={() => setOpen(false)}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-sidebar-border p-4">
          <div className="flex items-center gap-2 text-xs text-sidebar-foreground/60">
            <Warehouse className="h-4 w-4" />
            Operations console
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

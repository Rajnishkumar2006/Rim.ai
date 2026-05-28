"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  MessageSquare, FileText, BarChart3, Settings, CreditCard, Plug,
  Shield, Sparkles, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useUIStore } from '@/lib/stores/useUIStore';
import { cn } from '@/lib/utils';

const mainNav = [
  { label: 'AI Chat', href: '/dashboard/chat', icon: MessageSquare },
  { label: 'Documents', href: '/dashboard/documents', icon: FileText },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Integrations', href: '/dashboard/integrations', icon: Plug },
];

const adminNav = [
  { label: 'Admin Panel', href: '/dashboard/admin', icon: Shield },
  { label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <>
      {/* Mobile overlay */}
      <div className={cn('fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity', sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none')} onClick={() => toggleSidebar()} />

      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 256 : 0, opacity: sidebarOpen ? 1 : 0 }}
        className={cn(
          'fixed inset-y-0 left-0 z-50 bg-card border-r overflow-hidden lg:overflow-visible lg:z-0',
          !sidebarOpen && 'lg:w-0 lg:border-r-0'
        )}
      >
        <div className="flex flex-col h-full" style={{ width: 256 }}>
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-4 border-b">
            <Link href="/dashboard/chat" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shadow-lg shadow-rim-500/25">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold gradient-text">RIM AI</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <ChevronLeft className={cn('w-4 h-4 transition-transform', !sidebarOpen && 'rotate-180')} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
            <p className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Main</p>
            {mainNav.map((item) => (
              <SidebarItem key={item.href} item={item} pathname={pathname} />
            ))}

            <p className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mt-6 mb-2">Settings</p>
            {adminNav.map((item) => (
              <SidebarItem key={item.href} item={item} pathname={pathname} />
            ))}
          </nav>

          {/* Bottom */}
          <div className="px-3 py-4 border-t">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
              <span>Collapse sidebar</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Toggle button when collapsed on desktop */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="hidden lg:flex fixed left-4 top-20 z-40 p-2 rounded-xl bg-card border shadow-sm hover:bg-muted transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </>
  );
}

function SidebarItem({ item, pathname }: { item: { label: string; href: string; icon: any }; pathname: string }) {
  const isActive = pathname === item.href;
  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-rim-500/10 text-rim-500 shadow-sm shadow-rim-500/5'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      )}
    >
      <item.icon className={cn('w-4 h-4', isActive ? 'text-rim-500' : 'text-muted-foreground')} />
      <span>{item.label}</span>
    </Link>
  );
}

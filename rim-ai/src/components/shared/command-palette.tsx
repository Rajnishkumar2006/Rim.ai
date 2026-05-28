"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MessageSquare, FileText, BarChart3, Settings, CreditCard, Plug, Shield } from 'lucide-react';
import { useUIStore } from '@/lib/stores/useUIStore';

const commands = [
  { label: 'AI Chat', href: '/dashboard/chat', icon: MessageSquare, shortcut: 'C' },
  { label: 'Documents', href: '/dashboard/documents', icon: FileText, shortcut: 'D' },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3, shortcut: 'A' },
  { label: 'Integrations', href: '/dashboard/integrations', icon: Plug, shortcut: 'I' },
  { label: 'Billing', href: '/dashboard/billing', icon: CreditCard, shortcut: 'B' },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings, shortcut: 'S' },
  { label: 'Admin Panel', href: '/dashboard/admin', icon: Shield, shortcut: 'Admin' },
];

export function CommandPalette() {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const commandOpen = useUIStore((s) => s.commandOpen);
  const setCommandOpen = useUIStore((s) => s.setCommandOpen);
  const router = useRouter();

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      setCommandOpen(!commandOpen);
    }
    if (e.key === 'Escape') setCommandOpen(false);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    }
    if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      router.push(filtered[selectedIndex].href);
      setCommandOpen(false);
    }
  }, [commandOpen, setCommandOpen, filtered, selectedIndex, router]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (commandOpen) setQuery('');
  }, [commandOpen]);

  return (
    <AnimatePresence>
      {commandOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setCommandOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2"
          >
            <div className="rounded-2xl border bg-card shadow-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-4 border-b py-3">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Type a command or search..."
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                  className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                  autoFocus
                />
                <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">ESC</kbd>
              </div>
              <div className="p-2 max-h-80 overflow-y-auto scrollbar-thin">
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">No results found.</div>
                ) : (
                  filtered.map((cmd, i) => (
                    <button
                      key={cmd.label}
                      onClick={() => { router.push(cmd.href); setCommandOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                        i === selectedIndex ? 'bg-rim-500/10 text-rim-500' : 'hover:bg-muted'
                      }`}
                    >
                      <cmd.icon className="w-4 h-4" />
                      <span className="flex-1 text-left">{cmd.label}</span>
                      <kbd className="h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                        {cmd.shortcut}
                      </kbd>
                    </button>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import { useUser } from '@clerk/nextjs';
import { MessageSquare, Plus, Trash2, Pin, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChatStore } from '@/lib/stores/useChatStore';
import { formatDate } from '@/lib/utils';
import type { ChatSession } from '@/lib/types';

export function ChatSidebar() {
  const { user } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const sessions = useChatStore((s) => s.sessions);
  const currentSession = useChatStore((s) => s.currentSession);
  const setSessions = useChatStore((s) => s.setSessions);
  const setCurrentSession = useChatStore((s) => s.setCurrentSession);
  const createSession = useChatStore((s) => s.createSession);
  const clearChat = useChatStore((s) => s.clearChat);

  useQuery({
    queryKey: ['chat-sessions', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', false)
        .order('updated_at', { ascending: false });
      if (data) setSessions(data as ChatSession[]);
      return data || [];
    },
    enabled: !!user?.id,
  });

  const filtered = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNewChat = () => {
    if (user?.id && user?.primaryEmailAddress?.emailAddress) {
      createSession('New Chat', user.id, user.primaryEmailAddress.emailAddress);
      clearChat();
    }
  };

  return (
    <div className="hidden md:flex flex-col w-64 border-r bg-card h-full">
      <div className="p-3 border-b">
        <Button onClick={handleNewChat} className="w-full gradient-bg" size="sm">
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>
      
      {sessions.length > 0 && (
        <div className="p-3 border-b">
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-muted text-sm placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-rim-500"
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            {searchQuery ? 'No conversations found' : 'No conversations yet'}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {filtered.map((session) => (
              <button
                key={session.id}
                onClick={() => {
                  setCurrentSession(session);
                  clearChat();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-colors ${
                  currentSession?.id === session.id
                    ? 'bg-rim-500/10 text-rim-500'
                    : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{session.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(session.updatedAt, 'relative')}</p>
                </div>
                {session.isPinned && <Pin className="w-3 h-3 text-yellow-500" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

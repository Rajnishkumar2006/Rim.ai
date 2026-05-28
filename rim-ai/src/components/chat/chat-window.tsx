"use client";

import { useState, useRef, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Copy, RotateCcw, Share2, Save } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';
import { useChat } from '@/lib/hooks/useChat';
import { useChatStore } from '@/lib/stores/useChatStore';
import { ChatSources } from './chat-sources';
import { cn, formatDate } from '@/lib/utils';
import type { ChatMessage as ChatMsg } from '@/lib/types';
import { toast } from 'sonner';

export function ChatWindow() {
  const { user, isLoaded } = useUser();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isComposing, setIsComposing] = useState(false);

  const { input, setInput, messages, sendMessage, isStreaming, currentContent, currentSources, currentInsights, currentConfidence } = useChat();
  const currentSession = useChatStore((s) => s.currentSession);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentContent]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming || !user?.id) return;

    const orgId = user.primaryEmailAddress?.emailAddress || 'default-org';
    const permissions = ['read', 'write'];
    await sendMessage(input.trim(), user.id, orgId, permissions);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('Copied to clipboard');
  };

  const allMessages = [...messages];
  if (isStreaming && currentContent) {
    allMessages.push({
      id: 'streaming',
      sessionId: currentSession?.id || '',
      role: 'assistant',
      content: currentContent,
      sources: currentSources,
      keyInsights: currentInsights,
      confidenceScore: currentConfidence,
      timestamp: new Date().toISOString(),
    } as ChatMsg);
  }

  if (!isLoaded) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-muted" />
          <div className="w-48 h-4 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-lg"
        >
          <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-6 shadow-lg shadow-rim-500/25">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3">How can I help you today?</h2>
          <p className="text-muted-foreground mb-8">
            Ask me anything about your company knowledge. I can search through all your connected documents and provide synthesized answers with sources.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              'What is our Q4 strategy?',
              'Summarize the latest meeting notes',
              'Find the API documentation',
              'Who is working on Project X?',
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setInput(suggestion);
                  textareaRef.current?.focus();
                }}
                className="p-3 rounded-xl border bg-card hover:border-rim-500/50 hover:shadow-sm text-sm text-left text-muted-foreground hover:text-foreground transition-all"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-6 space-y-6">
        <AnimatePresence>
          {allMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-4', msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shrink-0 shadow-md">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <div className={cn('max-w-[80%]', msg.role === 'user' ? 'order-first' : '')}>
                <div className={cn(
                  'px-4 py-3 rounded-2xl',
                  msg.role === 'user'
                    ? 'bg-rim-500 text-white rounded-br-md'
                    : 'bg-card border rounded-bl-md'
                )}>
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
                
                {/* Message actions */}
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mt-2 ml-1">
                    <button onClick={() => handleCopy(msg.content)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors" title="Copy">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors" title="Regenerate">
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors" title="Share">
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors" title="Save">
                      <Save className="w-3.5 h-3.5" />
                    </button>
                    <span className="ml-auto text-xs text-muted-foreground">{formatDate(msg.timestamp, 'relative')}</span>
                  </div>
                )}

                {/* Sources panel */}
                {msg.role === 'assistant' && (msg.sources?.length || 0) > 0 && (
                  <ChatSources sources={msg.sources || []} insights={msg.keyInsights || []} confidence={msg.confidenceScore} />
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <span className="text-sm font-medium">{user?.firstName?.[0] || user?.emailAddresses[0]?.emailAddress[0].toUpperCase()}</span>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isStreaming && !currentContent && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-1 px-4 py-3 rounded-2xl bg-card border rounded-bl-md">
              <div className="w-2 h-2 rounded-full bg-muted-foreground typing-dot" />
              <div className="w-2 h-2 rounded-full bg-muted-foreground typing-dot" />
              <div className="w-2 h-2 rounded-full bg-muted-foreground typing-dot" />
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t bg-card p-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2 bg-muted/50 rounded-2xl border p-2 focus-within:border-rim-500 focus-within:ring-2 focus-within:ring-rim-500/20 transition-all">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={() => setIsComposing(false)}
              placeholder="Ask anything about your company knowledge..."
              rows={1}
              className="flex-1 bg-transparent outline-none text-sm resize-none placeholder:text-muted-foreground max-h-[200px] px-2 py-1.5"
              disabled={isStreaming}
            />
            <Button
              type="submit"
              size="icon"
              className="rounded-xl shrink-0 gradient-bg disabled:opacity-50"
              disabled={!input.trim() || isStreaming}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            RIM AI can make mistakes. Verify important information from source documents.
          </p>
        </form>
      </div>
    </div>
  );
}

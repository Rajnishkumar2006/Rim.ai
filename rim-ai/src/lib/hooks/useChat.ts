import { useState, useCallback } from 'react';
import { streamChatMessage } from '@/lib/services/chat';
import type { ChatRequest, StreamChunk, ChatMessage as ChatMsg } from '@/lib/types';
import { useChatStore } from '@/lib/stores/useChatStore';

export function useChat() {
  const [input, setInput] = useState('');
  const isStreaming = useChatStore((s) => s.isStreaming);
  const messages = useChatStore((s) => s.messages);
  const currentSession = useChatStore((s) => s.currentSession);
  const currentContent = useChatStore((s) => s.currentContent);
  const currentSources = useChatStore((s) => s.currentSources);
  const currentInsights = useChatStore((s) => s.currentInsights);
  const currentConfidence = useChatStore((s) => s.currentConfidence);
  
  const addMessage = useChatStore((s) => s.addMessage);
  const setStreaming = useChatStore((s) => s.setStreaming);
  const setLoading = useChatStore((s) => s.setLoading);
  const setError = useChatStore((s) => s.setError);
  const appendContent = useChatStore((s) => s.appendContent);
  const setSources = useChatStore((s) => s.setSources);
  const setInsights = useChatStore((s) => s.setInsights);
  const setConfidence = useChatStore((s) => s.setConfidence);

  const sendMessage = useCallback(async (query: string, userId: string, organizationId: string, userPermissions: string[]) => {
    if (!query.trim()) return;
    
    const userMessage: ChatMsg = {
      id: crypto.randomUUID(),
      sessionId: currentSession?.id || '',
      role: 'user',
      content: query,
      sources: null,
      keyInsights: null,
      confidenceScore: 'medium',
      timestamp: new Date().toISOString(),
    };
    
    addMessage(userMessage);
    setInput('');
    setStreaming(true);
    setLoading(true);
    setError(null);
    
    try {
      const request: ChatRequest = {
        query,
        userId,
        sessionId: currentSession?.id || crypto.randomUUID(),
        organizationId,
        userPermissions: userPermissions as any[],
        previousMessages: messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
      };

      let accumulatedContent = '';
      await streamChatMessage(request, (chunk: StreamChunk) => {
        if (chunk.type === 'content') {
          accumulatedContent += chunk.data;
          appendContent(chunk.data);
        } else if (chunk.type === 'source') {
          setSources([...currentSources, chunk.data]);
        } else if (chunk.type === 'insight') {
          setInsights([...currentInsights, chunk.data]);
        } else if (chunk.type === 'confidence') {
          setConfidence(chunk.data);
        } else if (chunk.type === 'error') {
          setError(chunk.data.message);
        } else if (chunk.type === 'done') {
          const assistantMessage: ChatMsg = {
            id: crypto.randomUUID(),
            sessionId: currentSession?.id || '',
            role: 'assistant',
            content: accumulatedContent,
            sources: currentSources,
            keyInsights: currentInsights,
            confidenceScore: currentConfidence,
            timestamp: new Date().toISOString(),
          };
          addMessage(assistantMessage);
          setStreaming(false);
          setLoading(false);
          appendContent('');
          setSources([]);
          setInsights([]);
          setConfidence('medium');
        }
      });
    } catch (error: any) {
      setError(error.message || 'Failed to send message');
      setStreaming(false);
      setLoading(false);
    }
  }, [currentSession, messages, currentSources, currentInsights, currentConfidence, addMessage, setStreaming, setLoading, setError, appendContent, setSources, setInsights, setConfidence]);

  return { input, setInput, messages, sendMessage, isStreaming, currentContent, currentSources, currentInsights, currentConfidence };
}

import { create } from 'zustand';
import type { ChatSession, ChatMessage, QuerySource, ConfidenceScore } from '@/lib/types';

interface ChatState {
  sessions: ChatSession[];
  currentSession: ChatSession | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  currentContent: string;
  currentSources: QuerySource[];
  currentInsights: string[];
  currentConfidence: ConfidenceScore;
  isLoading: boolean;
  error: string | null;
  setSessions: (sessions: ChatSession[]) => void;
  setCurrentSession: (session: ChatSession | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  appendContent: (content: string) => void;
  setStreaming: (streaming: boolean) => void;
  setSources: (sources: QuerySource[]) => void;
  setInsights: (insights: string[]) => void;
  setConfidence: (confidence: ConfidenceScore) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  isStreaming: false,
  currentContent: '',
  currentSources: [],
  currentInsights: [],
  currentConfidence: 'medium',
  isLoading: false,
  error: null,
  setSessions: (sessions) => set({ sessions }),
  setCurrentSession: (currentSession) => set({ currentSession }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  appendContent: (content) => set((state) => ({ currentContent: state.currentContent + content })),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setSources: (currentSources) => set({ currentSources }),
  setInsights: (currentInsights) => set({ currentInsights }),
  setConfidence: (currentConfidence) => set({ currentConfidence }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearChat: () => set({
    messages: [], currentContent: '', currentSources: [],
    currentInsights: [], currentConfidence: 'medium', error: null,
  }),
}));

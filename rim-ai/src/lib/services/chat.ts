import type { ChatRequest, AIResponse, StreamChunk } from '@/lib/types';

const N8N_CHAT_WEBHOOK = process.env.NEXT_PUBLIC_N8N_CHAT_WEBHOOK || '';

export async function sendChatMessage(request: ChatRequest): Promise<AIResponse> {
  try {
    const response = await fetch(N8N_CHAT_WEBHOOK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (process.env.N8N_API_KEY || ''),
      },
      body: JSON.stringify({
        query: request.query,
        userId: request.userId,
        sessionId: request.sessionId,
        organizationId: request.organizationId,
        permissions: request.userPermissions,
        previousMessages: request.previousMessages,
      }),
    });

    if (!response.ok) throw new Error('Chat request failed: ' + response.statusText);

    const data = await response.json();
    return {
      answer: data.answer || data.response || data.output || '',
      sources: data.sources || [],
      keyInsights: data.keyInsights || [],
      confidenceScore: data.confidenceScore || 'medium',
      latencyMs: data.latencyMs || data.latency_ms || 0,
      cached: data.cached || false,
    };
  } catch (error) {
    console.error('Chat service error:', error);
    throw error;
  }
}

export async function streamChatMessage(request: ChatRequest, onChunk: (chunk: StreamChunk) => void): Promise<void> {
  try {
    const response = await fetch(N8N_CHAT_WEBHOOK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (process.env.N8N_API_KEY || ''),
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify({
        query: request.query,
        userId: request.userId,
        sessionId: request.sessionId,
        organizationId: request.organizationId,
        permissions: request.userPermissions,
        previousMessages: request.previousMessages,
        stream: true,
      }),
    });

    if (!response.ok) throw new Error('Stream request failed: ' + response.statusText);

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No reader available');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            onChunk({ type: data.type || 'content', data: data.data || data });
          } catch {
            onChunk({ type: 'content', data: line.slice(6) });
          }
        }
      }
    }
  } catch (error) {
    console.error('Stream chat error:', error);
    onChunk({ type: 'error', data: { message: 'Failed to stream response' } });
  }
}

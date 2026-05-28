import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/services/supabase';
import { searchVectors } from '@/lib/services/qdrant';
import { OpenAI } from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const N8N_CHAT_WEBHOOK = process.env.NEXT_PUBLIC_N8N_CHAT_WEBHOOK;

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { query, sessionId, messageHistory = [] } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // Get user's organization and permissions
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('organization_id, team_id, role')
      .eq('clerk_id', userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Call n8n webhook for AI response
    if (!N8N_CHAT_WEBHOOK) {
      return NextResponse.json({ error: 'Chat webhook not configured' }, { status: 500 });
    }

    const response = await fetch(N8N_CHAT_WEBHOOK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.N8N_API_KEY || ''}`,
      },
      body: JSON.stringify({
        query,
        userId: user.organization_id,
        sessionId: sessionId || user.organization_id,
        organizationId: user.organization_id,
        permissions: [user.role],
        previousMessages: messageHistory,
      }),
    });

    if (!response.ok) {
      throw new Error(`n8n webhook failed: ${response.statusText}`);
    }

    const data = await response.json();

    // Log the query
    await supabaseAdmin.from('query_logs').insert({
      user_id: userId,
      organization_id: user.organization_id,
      query,
      response: data.answer || data.response || '',
      sources: data.sources || null,
      cached: data.cached || false,
      latency_ms: data.latencyMs || data.latency_ms || 0,
      session_id: sessionId || user.organization_id,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

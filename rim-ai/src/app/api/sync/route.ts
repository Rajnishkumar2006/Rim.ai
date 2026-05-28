import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/services/supabase';

const N8N_SYNC_WEBHOOK = process.env.N8N_SYNC_WEBHOOK;

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { organizationId, integrationType } = body;

    if (!organizationId || !integrationType) {
      return NextResponse.json({ error: 'Organization ID and integration type are required' }, { status: 400 });
    }

    // Get user's role to verify permission
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('clerk_id', userId)
      .single();

    if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Trigger n8n sync workflow
    if (!N8N_SYNC_WEBHOOK) {
      return NextResponse.json({ error: 'Sync webhook not configured' }, { status: 500 });
    }

    const response = await fetch(N8N_SYNC_WEBHOOK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.N8N_API_KEY || ''}`,
      },
      body: JSON.stringify({
        action: 'sync',
        integrationType,
        organizationId,
        triggeredBy: userId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Sync webhook failed: ${response.statusText}`);
    }

    // Log sync
    await supabaseAdmin.from('sync_logs').insert({
      organization_id: organizationId,
      integration_type: integrationType,
      status: 'syncing',
      files_processed: 0,
      files_indexed: 0,
      files_failed: 0,
      started_at: new Date().toISOString(),
    });

    const data = await response.json();
    return NextResponse.json({ success: true, executionId: data.executionId });
  } catch (error: any) {
    console.error('Sync API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

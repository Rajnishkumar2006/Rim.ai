import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/services/supabase';

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');

    if (!organizationId) {
      return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('integrations')
      .select('*')
      .eq('organization_id', organizationId);

    if (error) throw error;

    return NextResponse.json({ integrations: data });
  } catch (error: any) {
    console.error('Integrations API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { organizationId, type, credentials } = body;

    if (!organizationId || !type) {
      return NextResponse.json({ error: 'Organization ID and type are required' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('integrations')
      .upsert({
        organization_id: organizationId,
        type,
        connected: true,
        status: 'pending',
        credentials: credentials || {},
        settings: {},
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ integration: data });
  } catch (error: any) {
    console.error('Create integration API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/services/supabase';

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check admin role
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('clerk_id', userId)
      .single();

    if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    const endpoint = searchParams.get('endpoint');

    if (!organizationId || !endpoint) {
      return NextResponse.json({ error: 'Organization ID and endpoint are required' }, { status: 400 });
    }

    let data: any = null;
    switch (endpoint) {
      case 'users':
        data = await supabaseAdmin.from('users').select('*').eq('organization_id', organizationId);
        break;
      case 'audit-logs':
        data = await supabaseAdmin.from('audit_logs').select('*, users(full_name, email)').eq('organization_id', organizationId).order('created_at', { ascending: false }).limit(50);
        break;
      case 'workflows':
        data = await supabaseAdmin.from('workflows').select('*').eq('organization_id', organizationId);
        break;
      case 'ingestion-errors':
        data = await supabaseAdmin.from('ingestion_errors').select('*').eq('organization_id', organizationId).order('timestamp', { ascending: false }).limit(50);
        break;
      case 'query-logs':
        data = await supabaseAdmin.from('query_logs').select('*').eq('organization_id', organizationId).order('timestamp', { ascending: false }).limit(50);
        break;
      default:
        return NextResponse.json({ error: 'Invalid endpoint' }, { status: 400 });
    }

    if (data.error) throw data.error;

    return NextResponse.json(data.data);
  } catch (error: any) {
    console.error('Admin API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

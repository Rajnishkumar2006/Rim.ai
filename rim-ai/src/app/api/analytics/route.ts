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
    const days = parseInt(searchParams.get('days') || '30');

    if (!organizationId) {
      return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Fetch analytics data
    const { data: analytics, error: analyticsError } = await supabaseAdmin
      .from('analytics')
      .select('*')
      .eq('organization_id', organizationId)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (analyticsError) throw analyticsError;

    // Fetch usage metrics
    const { data: usageMetrics, error: usageError } = await supabaseAdmin
      .from('usage_metrics')
      .select('*')
      .eq('organization_id', organizationId)
      .order('period', { ascending: false })
      .limit(1);

    if (usageError) throw usageError;

    // Fetch sync logs
    const { data: syncLogs, error: syncError } = await supabaseAdmin
      .from('sync_logs')
      .select('*')
      .eq('organization_id', organizationId)
      .order('started_at', { ascending: false })
      .limit(20);

    if (syncError) throw syncError;

    return NextResponse.json({
      analytics: analytics || [],
      usageMetrics: usageMetrics?.[0] || null,
      syncLogs: syncLogs || [],
    });
  } catch (error: any) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

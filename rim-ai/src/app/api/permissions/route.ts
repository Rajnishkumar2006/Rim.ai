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
    const documentId = searchParams.get('documentId');
    const organizationId = searchParams.get('organizationId');

    if (!documentId || !organizationId) {
      return NextResponse.json({ error: 'Document ID and organization ID are required' }, { status: 400 });
    }

    // Get user's permissions for this document
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('organization_id, team_id, role')
      .eq('clerk_id', userId)
      .single();

    if (!user || user.organization_id !== organizationId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check document permissions
    const { data: permissions, error } = await supabaseAdmin
      .from('document_permissions')
      .select('*')
      .eq('document_id', documentId)
      .or(`user_id.eq.${userId},team_id.eq.${user.team_id},organization_id.eq.${organizationId}`);

    if (error) throw error;

    const hasAccess = permissions.length > 0;

    return NextResponse.json({ hasAccess, permissions });
  } catch (error: any) {
    console.error('Permissions API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

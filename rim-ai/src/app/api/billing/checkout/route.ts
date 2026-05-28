import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { createCheckoutSession } from '@/lib/services/stripe';
import { supabaseAdmin } from '@/lib/services/supabase';

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { priceId, organizationId } = body;

    if (!priceId || !organizationId) {
      return NextResponse.json({ error: 'Price ID and organization ID are required' }, { status: 400 });
    }

    // Get organization's Stripe customer ID
    const { data: org } = await supabaseAdmin
      .from('organizations')
      .select('stripe_customer_id')
      .eq('id', organizationId)
      .single();

    const session = await createCheckoutSession({
      priceId,
      customerId: org?.stripe_customer_id || undefined,
      organizationId,
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=true`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?canceled=true`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Checkout API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

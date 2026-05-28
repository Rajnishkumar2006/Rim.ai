import { NextRequest, NextResponse } from 'next/server';
import { handleStripeWebhook } from '@/lib/services/stripe';
import { supabaseAdmin } from '@/lib/services/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature') || '';

    const event = await handleStripeWebhook(body, signature);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        const organizationId = session.metadata?.organizationId;
        const customerId = session.customer as string;
        const subscriptionId = session.subscription as string;

        if (organizationId) {
          await supabaseAdmin.from('organizations').update({
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            updated_at: new Date().toISOString(),
          }).eq('id', organizationId);

          await supabaseAdmin.from('subscriptions').insert({
            organization_id: organizationId,
            plan: 'pro',
            status: 'active',
            stripe_subscription_id: subscriptionId,
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            cancel_at_period_end: false,
          });
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as any;
        const organizationId = subscription.metadata?.organizationId;

        if (organizationId) {
          await supabaseAdmin.from('subscriptions').update({
            status: subscription.status,
            cancel_at_period_end: subscription.cancel_at_period_end,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          }).eq('stripe_subscription_id', subscription.id);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        const organizationId = subscription.metadata?.organizationId;

        if (organizationId) {
          await supabaseAdmin.from('subscriptions').update({
            status: 'canceled',
            cancel_at_period_end: false,
            updated_at: new Date().toISOString(),
          }).eq('stripe_subscription_id', subscription.id);

          await supabaseAdmin.from('organizations').update({
            plan: 'free',
            updated_at: new Date().toISOString(),
          }).eq('id', organizationId);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as any;
        const organizationId = invoice.metadata?.organizationId;

        if (organizationId) {
          await supabaseAdmin.from('subscriptions').update({
            status: 'past_due',
            updated_at: new Date().toISOString(),
          }).eq('stripe_subscription_id', invoice.subscription);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed', message: error.message },
      { status: 400 }
    );
  }
}

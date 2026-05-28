import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia' as any,
});

export async function createCheckoutSession(params: {
  priceId: string;
  customerId?: string;
  organizationId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  return stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: params.customerId,
    line_items: [{ price: params.priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: { organizationId: params.organizationId },
    subscription_data: { metadata: { organizationId: params.organizationId } },
  });
}

export async function createBillingPortalSession(customerId: string, returnUrl: string) {
  return stripe.billingPortal.sessions.create({ customer: customerId, return_url: returnUrl });
}

export async function handleStripeWebhook(payload: string | Buffer, signature: string) {
  return stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET!);
}

export async function updateSubscription(subscriptionId: string, params: { cancelAtPeriodEnd?: boolean; priceId?: string }) {
  const updates: Record<string, any> = {};
  if (params.cancelAtPeriodEnd !== undefined) updates.cancel_at_period_end = params.cancelAtPeriodEnd;
  if (params.priceId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const items = subscription.items.data.map((item) => ({ id: item.id, price: params.priceId }));
    updates.items = items;
    updates.proration_behavior = 'create_prorations';
  }
  return stripe.subscriptions.update(subscriptionId, updates);
}

export async function getSubscription(subscriptionId: string) {
  return stripe.subscriptions.retrieve(subscriptionId);
}

export { stripe };

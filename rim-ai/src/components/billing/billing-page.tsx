"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Check, ArrowRight, CreditCard, TrendingUp, Zap, FileText } from 'lucide-react';
import { toast } from 'sonner';
import type { Subscription, UsageMetrics } from '@/lib/types';

const PLANS = [
  {
    name: 'Free',
    price: 0,
    period: 'month',
    description: 'Get started with AI-powered knowledge search.',
    features: ['100 documents indexed', '100 AI queries/month', '2 integrations', 'Basic analytics', 'Community support'],
    icon: FileText,
  },
  {
    name: 'Pro',
    price: 49,
    period: 'month',
    description: 'For growing teams that need more power.',
    features: ['10,000 documents indexed', 'Unlimited AI queries', 'All 6+ integrations', 'Advanced analytics', 'Priority support', 'Team collaboration', 'Custom workflows'],
    icon: Zap,
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 299,
    period: 'month',
    description: 'For organizations with advanced needs.',
    features: ['Unlimited everything', 'SSO & SAML', 'Advanced permissions', 'Audit logs', 'Dedicated support', 'Custom integrations', 'SLA guarantee', 'On-premise option'],
    icon: TrendingUp,
  },
];

export function BillingPage() {
  const { org } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);

  const { data: subscription, isLoading: loadingSub } = useQuery({
    queryKey: ['subscription', org?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('organization_id', org?.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      return data as Subscription | undefined;
    },
    enabled: !!org?.id,
  });

  const { data: usageMetrics } = useQuery({
    queryKey: ['usage-metrics', org?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('usage_metrics')
        .select('*')
        .eq('organization_id', org?.id)
        .order('period', { ascending: false })
        .limit(1);
      return data?.[0] as UsageMetrics | undefined;
    },
    enabled: !!org?.id,
  });

  const currentPlan = subscription?.plan || 'free';
  const currentPlanIndex = PLANS.findIndex((p) => p.name.toLowerCase() === currentPlan);

  const handleUpgrade = async (planIndex: number) => {
    if (planIndex <= currentPlanIndex) {
      toast.info('You are already on this plan or a higher one.');
      return;
    }

    setSelectedPlan(planIndex);
    try {
      const plan = PLANS[planIndex];
      // In production, this would create a Stripe checkout session
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: plan.name === 'Pro' ? process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PRO : process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_ENTERPRISE,
          organizationId: org?.id,
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Failed to create checkout session');
      }
    } catch {
      toast.error('Failed to process upgrade');
    } finally {
      setSelectedPlan(null);
    }
  };

  const handleManageBilling = async () => {
    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ organizationId: org?.id }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Failed to create billing portal session');
      }
    } catch {
      toast.error('Failed to open billing portal');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Billing & Subscription</h1>
        <p className="text-muted-foreground mt-1">Manage your plan and view usage</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-rim-500" />
                Current Plan: {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}
              </CardTitle>
              <CardDescription>
                {subscription?.status === 'active'
                  ? `Active • Renews ${subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString() : 'N/A'}`
                  : 'No active subscription'}
              </CardDescription>
            </div>
            {subscription?.stripeSubscriptionId && (
              <Button variant="outline" onClick={handleManageBilling}>
                Manage Billing
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {usageMetrics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Documents</span>
                  <span className="text-sm font-medium">{usageMetrics.documentsIndexed} / {currentPlan === 'free' ? '100' : currentPlan === 'pro' ? '10,000' : '∞'}</span>
                </div>
                <Progress value={currentPlan === 'free' ? (usageMetrics.documentsIndexed / 100) * 100 : currentPlan === 'pro' ? (usageMetrics.documentsIndexed / 10000) * 100 : 0} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">AI Queries</span>
                  <span className="text-sm font-medium">{usageMetrics.aiQueries} / {currentPlan === 'free' ? '100' : '∞'}</span>
                </div>
                <Progress value={currentPlan === 'free' ? (usageMetrics.aiQueries / 100) * 100 : 0} className="h-2" />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan, i) => (
          <Card key={plan.name} className={`relative ${plan.highlighted ? 'border-rim-500 shadow-lg shadow-rim-500/10' : ''}`}>
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-rim-500">Most Popular</Badge>
              </div>
            )}
            <CardHeader>
              <plan.icon className="w-6 h-6 text-rim-500 mb-2" />
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-3xl font-bold">${plan.price}</span>
                <span className="text-muted-foreground">/{plan.period}</span>
              </div>
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={plan.highlighted ? 'default' : 'outline'}
                onClick={() => handleUpgrade(i)}
                disabled={selectedPlan === i || i <= currentPlanIndex}
              >
                {i === 0 ? 'Current Plan' : i <= currentPlanIndex ? 'Downgrade' : `Upgrade to ${plan.name}`}
                {i > currentPlanIndex && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

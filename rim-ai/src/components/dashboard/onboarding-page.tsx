"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Building2, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { supabase } from '@/lib/services/supabase';
import { toast } from 'sonner';

export function OnboardingPage() {
  const { user } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [orgSlug, setOrgSlug] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateOrganization = async () => {
    if (!user || !orgName.trim()) return;
    setIsSubmitting(true);

    try {
      // Create organization in Supabase
      const { data: org, error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: orgName,
          slug: orgSlug || orgName.toLowerCase().replace(/\s+/g, '-'),
          plan: 'free',
          max_documents: 100,
          max_queries: 100,
        })
        .select()
        .single();

      if (orgError) throw orgError;

      // Create organization member
      await supabase.from('organization_members').insert({
        organization_id: org.id,
        user_id: user.id,
        role: 'owner',
        status: 'active',
        joined_at: new Date().toISOString(),
      });

      // Update user with organization
      await supabase
        .from('users')
        .update({ organization_id: org.id })
        .eq('clerk_id', user.id);

      // Initialize integrations
      const integrations = ['google-drive', 'notion', 'slack', 'github', 'dropbox', 'onedrive'];
      for (const type of integrations) {
        await supabase.from('integrations').insert({
          organization_id: org.id,
          type,
          connected: false,
          status: 'idle',
          synced_files: 0,
          total_files: 0,
          sync_progress: 0,
          credentials: {},
          settings: {},
        });
      }

      // Initialize analytics
      await supabase.from('analytics').insert({
        organization_id: org.id,
        date: new Date().toISOString().split('T')[0],
        queries_count: 0,
        avg_latency_ms: 0,
        cache_hit_rate: 0,
        documents_indexed: 0,
        active_users: 0,
        tokens_used: 0,
      });

      toast.success('Organization created successfully!');
      router.push('/dashboard/chat');
    } catch (error: any) {
      console.error('Onboarding error:', error);
      toast.error('Failed to create organization. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background via-muted/20 to-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-rim-500/25">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Welcome to RIM AI</h1>
          <p className="text-muted-foreground mt-1">Let&apos;s set up your workspace</p>
        </div>

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-rim-500" />
                Create Your Organization
              </CardTitle>
              <CardDescription>
                This is where your team&apos;s knowledge will be stored and searched.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Organization Name</label>
                <Input
                  placeholder="Acme Corp"
                  value={orgName}
                  onChange={(e) => {
                    setOrgName(e.target.value);
                    setOrgSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                  }}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">URL Slug</label>
                <Input
                  placeholder="acme-corp"
                  value={orgSlug}
                  onChange={(e) => setOrgSlug(e.target.value)}
                />
              </div>
              <Button
                className="w-full gradient-bg"
                size="lg"
                onClick={() => {
                  if (orgName.trim()) setStep(2);
                }}
                disabled={!orgName.trim()}
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-rim-500" />
                Ready to Connect?
              </CardTitle>
              <CardDescription>
                We&apos;ll create your workspace. You can connect your tools on the next screen.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted">
                  <Users className="w-5 h-5 text-rim-500" />
                  <div>
                    <p className="font-medium text-sm">{orgName}</p>
                    <p className="text-xs text-muted-foreground">Your organization</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button className="flex-1 gradient-bg" onClick={handleCreateOrganization} disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Workspace'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>You can invite team members later</span>
        </div>
      </motion.div>
    </div>
  );
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import type { Integration, SyncLog, SyncStatus } from '@/lib/types';

export function useIntegrations(organizationId: string) {
  const queryClient = useQueryClient();

  const { data: integrations, isLoading } = useQuery({
    queryKey: ['integrations', organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('organization_id', organizationId);
      if (error) throw error;
      return data as Integration[];
    },
    enabled: !!organizationId,
  });

  const { data: syncLogs } = useQuery({
    queryKey: ['sync-logs', organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sync_logs')
        .select('*')
        .eq('organization_id', organizationId)
        .order('started_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as SyncLog[];
    },
    enabled: !!organizationId,
  });

  const triggerSync = useMutation({
    mutationFn: async (integrationType: string) => {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ integrationType, organizationId }),
      });
      if (!response.ok) throw new Error('Sync trigger failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sync-logs', organizationId] });
    },
  });

  const updateIntegrationStatus = useMutation({
    mutationFn: async ({ integrationId, status }: { integrationId: string; status: SyncStatus }) => {
      const { data, error } = await supabase
        .from('integrations')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', integrationId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations', organizationId] });
    },
  });

  return { integrations, syncLogs, isLoading, triggerSync, updateIntegrationStatus };
}

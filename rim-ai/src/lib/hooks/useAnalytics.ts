import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import type { Analytics, UsageMetrics } from '@/lib/types';

export function useAnalytics(organizationId: string, days = 30) {
  const { data: analytics, isLoading: loadingAnalytics } = useQuery({
    queryKey: ['analytics', organizationId, days],
    queryFn: async () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      const { data, error } = await supabase
        .from('analytics')
        .select('*')
        .eq('organization_id', organizationId)
        .gte('date', startDate.toISOString().split('T')[0])
        .order('date', { ascending: true });
      if (error) throw error;
      return data as Analytics[];
    },
    enabled: !!organizationId,
  });

  const { data: usageMetrics, isLoading: loadingMetrics } = useQuery({
    queryKey: ['usage-metrics', organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('usage_metrics')
        .select('*')
        .eq('organization_id', organizationId)
        .order('period', { ascending: false })
        .limit(1);
      if (error) throw error;
      return data?.[0] as UsageMetrics | undefined;
    },
    enabled: !!organizationId,
  });

  return { analytics, usageMetrics, isLoading: loadingAnalytics || loadingMetrics };
}

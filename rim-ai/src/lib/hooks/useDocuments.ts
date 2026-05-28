import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import type { Document } from '@/lib/types';

export function useDocuments(organizationId: string, filters?: {
  source?: string; search?: string; status?: string; page?: number; limit?: number;
}) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['documents', organizationId, filters],
    queryFn: async () => {
      let query = supabase.from('documents').select('*', { count: 'exact' }).eq('organization_id', organizationId);
      
      if (filters?.source) query = query.eq('source', filters.source);
      if (filters?.search) query = query.ilike('document_name', '%' + filters.search + '%');
      if (filters?.status) query = query.eq('indexed_status', filters.status);

      const page = filters?.page || 1;
      const limit = filters?.limit || 20;
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      const { data: docs, error: err, count } = await query
        .range(from, to)
        .order('created_at', { ascending: false });
      
      if (err) throw err;
      return { documents: docs as Document[], count: count || 0, page, limit };
    },
    enabled: !!organizationId,
  });

  const deleteDocument = useMutation({
    mutationFn: async (documentId: string) => {
      const { error } = await supabase.from('documents').delete().eq('id', documentId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', organizationId] });
    },
  });

  const reindexDocument = useMutation({
    mutationFn: async (documentId: string) => {
      const { error } = await supabase
        .from('documents')
        .update({ indexed_status: 'reindexing', updated_at: new Date().toISOString() })
        .eq('id', documentId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', organizationId] });
    },
  });

  return { documents: data?.documents, count: data?.count, page: data?.page, limit: data?.limit, isLoading, error, deleteDocument, reindexDocument };
}

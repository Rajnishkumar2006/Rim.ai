import { useAuth as useClerkAuth, useUser as useClerkUser, useOrganization } from '@clerk/nextjs';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import type { User, Organization as Org, UserRole } from '@/lib/types';

export function useAuth() {
  const { userId, sessionId, getToken } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();
  const { organization } = useOrganization();

  const { data: dbUser, isLoading: loadingUser } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase.from('users').select('*').eq('clerk_id', userId).single();
      if (error) throw error;
      return data as User;
    },
    enabled: !!userId,
  });

  const { data: dbOrg, isLoading: loadingOrg } = useQuery({
    queryKey: ['organization', organization?.id || dbUser?.organizationId],
    queryFn: async () => {
      const orgId = organization?.id || dbUser?.organizationId;
      if (!orgId) return null;
      const { data, error } = await supabase.from('organizations').select('*').eq('id', orgId).single();
      if (error) throw error;
      return data as Org;
    },
    enabled: !!organization?.id || !!dbUser?.organizationId,
  });

  return {
    userId,
    sessionId,
    getToken,
    clerkUser,
    organization,
    user: dbUser,
    org: dbOrg,
    isLoading: loadingUser || loadingOrg,
    isAuthenticated: !!userId,
    role: (dbUser?.role || 'member') as UserRole,
  };
}

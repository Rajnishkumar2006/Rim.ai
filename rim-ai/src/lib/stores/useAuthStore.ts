import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole, Organization, Integration } from '@/lib/types';

interface AuthState {
  user: {
    id: string | null;
    email: string | null;
    fullName: string | null;
    avatarUrl: string | null;
    role: UserRole | null;
    organizationId: string | null;
    teamId: string | null;
  };
  organization: Organization | null;
  integrations: Integration[];
  isLoading: boolean;
  setUser: (user: AuthState['user']) => void;
  setOrganization: (org: Organization | null) => void;
  setIntegrations: (integrations: Integration[]) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: { id: null, email: null, fullName: null, avatarUrl: null, role: null, organizationId: null, teamId: null },
      organization: null,
      integrations: [],
      isLoading: false,
      setUser: (user) => set({ user }),
      setOrganization: (organization) => set({ organization }),
      setIntegrations: (integrations) => set({ integrations }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({
        user: { id: null, email: null, fullName: null, avatarUrl: null, role: null, organizationId: null, teamId: null },
        organization: null,
        integrations: [],
      }),
    }),
    { name: 'rim-auth-storage' }
  )
);

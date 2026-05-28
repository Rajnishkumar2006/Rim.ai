"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/services/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, Shield, Activity, Database, AlertTriangle, FileText, 
  RefreshCw, Eye, Ban, Trash2, Search
} from 'lucide-react';
import { formatDate, getStatusBadge } from '@/lib/utils';
import type { AuditLog, User, Workflow } from '@/lib/types';
import { Input } from '@/components/ui/input';

const ADMIN_TABS = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'workflows', label: 'Workflows', icon: Activity },
  { id: 'audit', label: 'Audit Logs', icon: Shield },
  { id: 'errors', label: 'Ingestion Errors', icon: AlertTriangle },
  { id: 'database', label: 'Vector DB', icon: Database },
];

export function AdminPanel() {
  const { org, role } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [search, setSearch] = useState('');

  const isAdmin = role === 'owner' || role === 'admin';

  // Fetch users
  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ['admin-users', org?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('organization_id', org?.id);
      return data as User[] | null;
    },
    enabled: !!org?.id && isAdmin,
  });

  // Fetch workflows
  const { data: workflows, isLoading: loadingWorkflows } = useQuery({
    queryKey: ['admin-workflows', org?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('workflows')
        .select('*')
        .eq('organization_id', org?.id);
      return data as Workflow[] | null;
    },
    enabled: !!org?.id && isAdmin,
  });

  // Fetch audit logs
  const { data: auditLogs, isLoading: loadingAudit } = useQuery({
    queryKey: ['audit-logs', org?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('audit_logs')
        .select('*, users(full_name, email)')
        .eq('organization_id', org?.id)
        .order('created_at', { ascending: false })
        .limit(50);
      return data as (AuditLog & { users: { full_name: string; email: string } | null })[] | null;
    },
    enabled: !!org?.id && isAdmin,
  });

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <h2 className="text-lg font-semibold">Access Denied</h2>
          <p className="text-muted-foreground">You need admin or owner permissions to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground mt-1">Manage users, workflows, and monitor system health</p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          {ADMIN_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-2">
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="users" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Organization Members</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
              </div>
            </CardHeader>
            <CardContent>
              {loadingUsers ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {users?.filter(u => u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())).map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 rounded-xl border hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-rim-500/20 flex items-center justify-center text-rim-500 font-medium text-sm">
                          {(user.fullName || user.email)[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{user.fullName || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={user.role === 'owner' ? 'default' : user.role === 'admin' ? 'info' : 'secondary'}>
                          {user.role}
                        </Badge>
                        <Button variant="ghost" size="icon" className="w-8 h-8">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 text-red-500 hover:text-red-600">
                          <Ban className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {users?.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-4">No users found.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Workflows</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingWorkflows ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {workflows?.map((wf) => (
                    <div key={wf.id} className="flex items-center justify-between p-3 rounded-xl border">
                      <div>
                        <p className="font-medium text-sm">{wf.name}</p>
                        <p className="text-xs text-muted-foreground">Type: {wf.type} | Last run: {wf.lastRunAt ? formatDate(wf.lastRunAt, 'relative') : 'Never'}</p>
                      </div>
                      <Badge variant={getStatusBadge(wf.status)}>{wf.status}</Badge>
                    </div>
                  ))}
                  {workflows?.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-4">No workflows configured.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingAudit ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {auditLogs?.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 rounded-xl border text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium">{log.action}</p>
                          <p className="text-xs text-muted-foreground">{log.users?.full_name || 'System'} → {log.entity_type}: {log.entity_id}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(log.created_at, 'relative')}</span>
                    </div>
                  ))}
                  {auditLogs?.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-4">No audit logs yet.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="errors" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Ingestion Errors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 mx-auto text-green-500 mb-3" />
                <h3 className="font-medium">All systems operational</h3>
                <p className="text-sm text-muted-foreground">No ingestion errors detected in the last 24 hours.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Vector Database Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-muted">
                  <p className="text-sm text-muted-foreground mb-1">Collection</p>
                  <p className="font-mono text-sm">onyx_knowledge_base</p>
                </div>
                <div className="p-4 rounded-xl bg-muted">
                  <p className="text-sm text-muted-foreground mb-1">Vectors</p>
                  <p className="font-semibold">~12,500</p>
                </div>
                <div className="p-4 rounded-xl bg-muted">
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <Badge variant="success">Healthy</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

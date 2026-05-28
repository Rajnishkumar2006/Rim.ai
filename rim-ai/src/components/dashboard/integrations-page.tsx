"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useIntegrations } from '@/lib/hooks/useIntegrations';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  RefreshCw, Link2, Link2Off, Clock, FileText, ExternalLink, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { formatDate, getStatusBadge, formatNumber } from '@/lib/utils';
import { toast } from 'sonner';
import type { Integration } from '@/lib/types';

const INTEGRATION_CONFIGS = [
  { type: 'google-drive', name: 'Google Drive', icon: '📁', color: 'text-green-500', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20' },
  { type: 'notion', name: 'Notion', icon: '📝', color: 'text-gray-500', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/20' },
  { type: 'slack', name: 'Slack', icon: '💬', color: 'text-purple-500', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/20' },
  { type: 'github', name: 'GitHub', icon: '🔧', color: 'text-gray-800 dark:text-gray-200', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/20' },
  { type: 'dropbox', name: 'Dropbox', icon: '📦', color: 'text-blue-500', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20' },
  { type: 'onedrive', name: 'OneDrive', icon: '☁️', color: 'text-blue-600', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20' },
];

export function IntegrationsPage() {
  const { org } = useAuth();
  const { integrations, syncLogs, isLoading, triggerSync, updateIntegrationStatus } = useIntegrations(org?.id || '');
  const [syncingType, setSyncingType] = useState<string | null>(null);

  const handleSync = async (type: string) => {
    setSyncingType(type);
    try {
      await triggerSync.mutateAsync(type);
      toast.success('Sync triggered successfully');
    } catch {
      toast.error('Failed to trigger sync');
    } finally {
      setSyncingType(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Connected Apps</h1>
        <p className="text-muted-foreground mt-1">Connect and manage your knowledge sources</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          INTEGRATION_CONFIGS.map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-6">
                <Skeleton className="h-40 rounded-xl" />
              </CardContent>
            </Card>
          ))
        ) : (
          INTEGRATION_CONFIGS.map((config) => {
            const integration = integrations?.find((i: Integration) => i.type === config.type);
            const isConnected = integration?.connected || false;
            const isSyncing = syncingType === config.type;
            const progress = integration?.syncProgress || 0;

            return (
              <Card key={config.type} className={`overflow-hidden hover:shadow-lg transition-shadow ${isConnected ? config.borderColor : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl ${config.bgColor} flex items-center justify-center text-2xl`}>
                      {config.icon}
                    </div>
                    <Badge variant={isConnected ? 'success' : 'secondary'}>
                      {isConnected ? 'Connected' : 'Not Connected'}
                    </Badge>
                  </div>

                  <h3 className="font-semibold text-lg mb-1">{config.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {isConnected ? 'Syncing documents automatically' : 'Connect to start indexing documents'}
                  </p>

                  {isConnected && integration && (
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Sync Progress</span>
                        <span className="font-medium">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          <span>{formatNumber(integration.syncedFiles)} files indexed</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{integration.lastSyncAt ? formatDate(integration.lastSyncAt, 'relative') : 'Never'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {isConnected ? (
                      <>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => handleSync(config.type)}
                          disabled={isSyncing}
                        >
                          {isSyncing ? (
                            <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Syncing...</>
                          ) : (
                            <><RefreshCw className="w-4 h-4 mr-2" /> Sync Now</>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateIntegrationStatus.mutate({ integrationId: integration?.id || '', status: 'idle' })}
                        >
                          <Link2Off className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        className="flex-1 gradient-bg"
                        onClick={() => {
                          toast.info(`Connecting to ${config.name}...`);
                        }}
                      >
                        <Link2 className="w-4 h-4 mr-2" />
                        Connect {config.name}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Sync Logs */}
      {syncLogs && syncLogs.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Recent Sync Activity</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {syncLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 rounded-xl border text-sm">
                  <div className="flex items-center gap-3">
                    {log.status === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : log.status === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                    )}
                    <div>
                      <p className="font-medium">{log.integrationType}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(log.startedAt, 'relative')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <span>{log.filesIndexed} indexed</span>
                    <span>{log.filesFailed} failed</span>
                    {log.duration && <span>{(log.duration / 1000).toFixed(1)}s</span>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

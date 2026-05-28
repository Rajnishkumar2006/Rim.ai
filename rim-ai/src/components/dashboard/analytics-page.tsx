"use client";

import { useAuth } from '@/lib/hooks/useAuth';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, MessageSquare, Zap, Users, Clock, AlertTriangle, Database, HardDrive } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { formatNumber } from '@/lib/utils';
import type { Analytics as AnalyticsType } from '@/lib/types';

const COLORS = ['#0c8ee9', '#36aaf5', '#0071cb', '#0259a5', '#074c88', '#0b4072'];

const KPICards = [
  { icon: FileText, label: 'Indexed Documents', key: 'documentsIndexed', color: 'text-rim-500' },
  { icon: MessageSquare, label: 'AI Queries Today', key: 'queriesCount', color: 'text-purple-500' },
  { icon: Zap, label: 'Token Usage', key: 'tokensUsed', color: 'text-yellow-500' },
  { icon: Users, label: 'Active Users', key: 'activeUsers', color: 'text-green-500' },
  { icon: Clock, label: 'Avg Response Time', key: 'avgLatencyMs', color: 'text-blue-500', format: (v: number) => `${v}ms` },
  { icon: AlertTriangle, label: 'Sync Errors', key: 'errors', color: 'text-red-500' },
  { icon: Database, label: 'Vector DB Usage', key: 'vectorUsage', color: 'text-rim-400', format: (v: number) => `${v}K vectors` },
  { icon: HardDrive, label: 'Storage Used', key: 'storageBytes', color: 'text-orange-500', format: (v: number) => `${(v / 1024 / 1024).toFixed(1)}MB` },
];

export function AnalyticsPage() {
  const { org } = useAuth();
  const { analytics, usageMetrics, isLoading } = useAnalytics(org?.id || '', 30);

  const latest = analytics?.[analytics.length - 1] as AnalyticsType | undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground mt-1">Monitor your AI knowledge platform performance</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPICards.map((kpi, i) => (
          <Card key={i} className="hover-lift">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                {isLoading && <Skeleton className="w-8 h-4" />}
              </div>
              {isLoading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <p className="text-2xl font-bold">
                  {kpi.key === 'avgLatencyMs' ? `${latest?.avgLatencyMs || 0}ms` :
                   kpi.key === 'errors' ? '0' :
                   kpi.key === 'vectorUsage' ? '12.5K' :
                   kpi.key === 'storageBytes' ? `${usageMetrics?.storage_bytes ? formatNumber(usageMetrics.storage_bytes) : '0'}` :
                   formatNumber(latest?.[kpi.key as keyof AnalyticsType] as number || 0)}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Queries Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={analytics || []}>
                  <defs>
                    <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0c8ee9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0c8ee9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }}
                  />
                  <Area type="monotone" dataKey="queriesCount" stroke="#0c8ee9" fillOpacity={1} fill="url(#colorQueries)" name="Queries" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Documents Indexed by Source</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={[
                  { name: 'Google Drive', value: 342 },
                  { name: 'Notion', value: 189 },
                  { name: 'Slack', value: 156 },
                  { name: 'GitHub', value: 89 },
                  { name: 'Dropbox', value: 45 },
                  { name: 'OneDrive', value: 67 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {COLORS.map((color, i) => (
                      <Cell key={i} fill={color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cache Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Cache Hit', value: 35 },
                      { name: 'Cache Miss', value: 65 },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#0c8ee9" />
                    <Cell fill="#e2e8f0" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Token Usage Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={analytics || []}>
                  <defs>
                    <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }}
                  />
                  <Area type="monotone" dataKey="tokensUsed" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorTokens)" name="Tokens" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

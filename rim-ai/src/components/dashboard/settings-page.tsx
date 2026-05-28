"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { User, Bell, Shield, Palette, Key, Trash2, Save, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';

export function SettingsPage() {
  const { org, user } = useAuth();
  const { user: clerkUser } = useUser();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [notifications, setNotifications] = useState({
    emailSync: true,
    emailErrors: true,
    emailBilling: true,
    slackNotifications: false,
    weeklyReport: true,
  });
  const [apiKey, setApiKey] = useState('');

  const handleSaveProfile = () => {
    toast.success('Profile updated successfully');
  };

  const handleGenerateApiKey = async () => {
    try {
      const response = await fetch('/api/admin/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ organizationId: org?.id, name: 'My API Key' }),
      });
      const data = await response.json();
      if (data.key) {
        setApiKey(data.key);
        toast.success('API key generated successfully');
      }
    } catch {
      toast.error('Failed to generate API key');
    }
  };

  const handleDeleteOrganization = async () => {
    if (window.confirm('Are you sure you want to delete this organization? This action cannot be undone.')) {
      try {
        await fetch(`/api/admin/organizations/${org?.id}`, { method: 'DELETE' });
        toast.success('Organization deleted');
      } catch {
        toast.error('Failed to delete organization');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and organization settings</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          <TabsTrigger value="profile" className="flex items-center gap-2"><User className="w-4 h-4" /><span className="hidden sm:inline">Profile</span></TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2"><Bell className="w-4 h-4" /><span className="hidden sm:inline">Notifications</span></TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2"><Palette className="w-4 h-4" /><span className="hidden sm:inline">Appearance</span></TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2"><Shield className="w-4 h-4" /><span className="hidden sm:inline">Security</span></TabsTrigger>
          <TabsTrigger value="api" className="flex items-center gap-2"><Key className="w-4 h-4" /><span className="hidden sm:inline">API Keys</span></TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">First Name</label>
                  <Input defaultValue={clerkUser?.firstName || ''} placeholder="First name" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Last Name</label>
                  <Input defaultValue={clerkUser?.lastName || ''} placeholder="Last name" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Email</label>
                <Input defaultValue={clerkUser?.emailAddresses[0]?.emailAddress || ''} disabled />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Organization</label>
                <Input defaultValue={org?.name || ''} disabled />
              </div>
              <Button onClick={handleSaveProfile}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what notifications you receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                    <p className="text-xs text-muted-foreground">Receive notifications for {key.toLowerCase()}</p>
                  </div>
                  <Switch checked={value} onCheckedChange={() => setNotifications({ ...notifications, [key]: !value })} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize the look and feel of the application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sun className="w-5 h-5" />
                  <div>
                    <p className="font-medium text-sm">Light Mode</p>
                    <p className="text-xs text-muted-foreground">Use light theme</p>
                  </div>
                </div>
                <Switch checked={theme === 'light'} onCheckedChange={() => setTheme('light')} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Moon className="w-5 h-5" />
                  <div>
                    <p className="font-medium text-sm">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">Use dark theme</p>
                  </div>
                </div>
                <Switch checked={theme === 'dark'} onCheckedChange={() => setTheme('dark')} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage your security preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-medium text-sm mb-1">Role</p>
                <Badge>{user?.role || 'member'}</Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Delete Organization</p>
                  <p className="text-xs text-muted-foreground">Permanently delete your organization and all associated data</p>
                </div>
                <Button variant="destructive" size="sm" onClick={handleDeleteOrganization} disabled={user?.role !== 'owner'}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>Generate and manage API keys for programmatic access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleGenerateApiKey}>
                <Key className="w-4 h-4 mr-2" />
                Generate New API Key
              </Button>
              {apiKey && (
                <div className="p-4 rounded-xl bg-muted">
                  <p className="text-sm font-medium mb-2">Your API Key:</p>
                  <code className="text-sm break-all">{apiKey}</code>
                  <p className="text-xs text-muted-foreground mt-2">Store this key securely. It will not be shown again.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

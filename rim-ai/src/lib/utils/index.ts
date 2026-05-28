import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function formatDate(date: string | Date, format?: string) {
  const d = new Date(date);
  if (format === 'relative') {
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function formatNumber(num: number) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function truncate(str: string, length: number) {
  return str.length <= length ? str : str.slice(0, length) + '...';
}

export function generateId() {
  return crypto.randomUUID();
}

export function getIntegrationColor(type: string): string {
  const colors: Record<string, string> = {
    'google-drive': 'text-green-500', 'notion': 'text-gray-500',
    'slack': 'text-purple-500', 'github': 'text-gray-800 dark:text-gray-200',
    'dropbox': 'text-blue-500', 'onedrive': 'text-blue-600',
  };
  return colors[type] || 'text-gray-500';
}

export function getStatusBadge(status: string): string {
  const badges: Record<string, string> = {
    'idle': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    'syncing': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
    'success': 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
    'error': 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    'pending': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
    'active': 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
    'inactive': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    'running': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  };
  return badges[status] || 'bg-gray-100 text-gray-700';
}

export function getConfidenceColor(score: string): string {
  const colors: Record<string, string> = {
    'high': 'text-green-500', 'medium': 'text-yellow-500', 'low': 'text-red-500',
  };
  return colors[score] || 'text-gray-500';
}

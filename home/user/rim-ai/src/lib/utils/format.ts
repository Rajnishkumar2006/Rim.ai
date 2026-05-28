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
    return formatRelativeDate(d);
  }
  
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatRelativeDate(date: Date) {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  if (months < 12) return `${months}mo ago`;
  return `${years}y ago`;
}

export function formatNumber(num: number) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function calculateConfidenceScore(sources: number, recency: number): 'high' | 'medium' | 'low' {
  if (sources >= 3 && recency < 30) return 'high';
  if (sources >= 2 || recency < 60) return 'medium';
  return 'low';
}

export function truncate(str: string, length: number) {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function generateId() {
  return crypto.randomUUID();
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function getIntegrationIcon(type: string): string {
  const icons: Record<string, string> = {
    'google-drive': '📁',
    'notion': '📝',
    'slack': '💬',
    'github': '🔧',
    'dropbox': '📦',
    'onedrive': '☁️',
  };
  return icons[type] || '📄';
}

export function getIntegrationColor(type: string): string {
  const colors: Record<string, string> = {
    'google-drive': 'text-green-500',
    'notion': 'text-gray-700 dark:text-gray-300',
    'slack': 'text-purple-500',
    'github': 'text-gray-800 dark:text-gray-200',
    'dropbox': 'text-blue-500',
    'onedrive': 'text-blue-600',
  };
  return colors[type] || 'text-gray-500';
}

export function getStatusBadgeClass(status: string): string {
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

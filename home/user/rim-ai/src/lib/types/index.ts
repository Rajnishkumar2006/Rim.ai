// ============================================
// Core Types for RIM AI
// ============================================

// User roles
export type UserRole = 'owner' | 'admin' | 'member' | 'viewer';

// Integration types
export type IntegrationType =
  | 'google-drive'
  | 'notion'
  | 'slack'
  | 'github'
  | 'dropbox'
  | 'onedrive';

// Sync status
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error' | 'pending';

// Document indexed status
export type IndexedStatus = 'not-indexed' | 'indexing' | 'indexed' | 'error' | 'reindexing';

// Plan type
export type PlanType = 'free' | 'pro' | 'enterprise';

// Permission level
export type PermissionLevel = 'read' | 'write' | 'admin' | 'none';

// Message role
export type MessageRole = 'user' | 'assistant' | 'system';

// Confidence score
export type ConfidenceScore = 'high' | 'medium' | 'low';

// ============================================
// Database Types (matching Supabase schema)
// ============================================

export interface User {
  id: string;
  clerkId: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: UserRole;
  organizationId: string | null;
  teamId: string | null;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string;
}

export interface Organization {
  id: string;
  clerkOrganizationId: string | null;
  name: string;
  slug: string;
  logo: string | null;
  plan: PlanType;
  maxDocuments: number;
  maxQueries: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: UserRole;
  invitedBy: string | null;
  invitedAt: string | null;
  joinedAt: string;
  status: 'active' | 'invited' | 'revoked';
}

export interface Document {
  id: string;
  documentId: string;
  organizationId: string;
  documentName: string;
  source: IntegrationType;
  documentUrl: string | null;
  author: string | null;
  userId: string | null;
  lastModified: string;
  permissions: Record<string, any>[];
  mimeType: string | null;
  fileSize: number | null;
  path: string | null;
  contentHash: string | null;
  indexedStatus: IndexedStatus;
  indexedAt: string | null;
  chunkCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentPermission {
  id: string;
  documentId: string;
  userId: string | null;
  teamId: string | null;
  organizationId: string;
  permissionLevel: PermissionLevel;
  createdAt: string;
}

export interface Integration {
  id: string;
  organizationId: string;
  type: IntegrationType;
  connected: boolean;
  status: SyncStatus;
  lastSyncAt: string | null;
  nextSyncAt: string | null;
  syncedFiles: number;
  totalFiles: number;
  syncProgress: number;
  credentials: Record<string, any>;
  settings: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface SyncLog {
  id: string;
  organizationId: string;
  integrationType: IntegrationType;
  status: SyncStatus;
  filesProcessed: number;
  filesIndexed: number;
  filesFailed: number;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
  duration: number | null;
}

export interface QueryLog {
  id: string;
  userId: string;
  organizationId: string;
  query: string;
  response: string | null;
  sources: QuerySource[] | null;
  cached: boolean;
  latencyMs: number;
  sessionId: string;
  timestamp: string;
}

export interface QuerySource {
  platform: IntegrationType;
  document: string;
  documentId: string;
  url: string | null;
  relevanceScore: number;
}

export interface ChatSession {
  id: string;
  userId: string;
  organizationId: string;
  title: string;
  isArchived: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  sources: QuerySource[] | null;
  keyInsights: string[] | null;
  confidenceScore: ConfidenceScore;
  timestamp: string;
}

export interface Subscription {
  id: string;
  organizationId: string;
  plan: PlanType;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete';
  stripeSubscriptionId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsageMetrics {
  organizationId: string;
  period: string;
  documentsIndexed: number;
  aiQueries: number;
  tokenUsage: number;
  storageBytes: number;
  apiCalls: number;
}

export interface Analytics {
  organizationId: string;
  date: string;
  queriesCount: number;
  avgLatencyMs: number;
  cacheHitRate: number;
  documentsIndexed: number;
  activeUsers: number;
  tokensUsed: number;
}

export interface Workflow {
  id: string;
  organizationId: string;
  name: string;
  type: 'sync' | 'query' | 'reindex';
  status: 'active' | 'inactive' | 'error' | 'running';
  lastRunAt: string | null;
  nextRunAt: string | null;
  config: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface IngestionError {
  id: string;
  documentId: string;
  source: IntegrationType;
  documentName: string;
  errorMessage: string;
  timestamp: string;
  retryCount: number;
}

export interface ApiKey {
  id: string;
  organizationId: string;
  name: string;
  key: string;
  encryptedKey: string;
  permissions: string[];
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  organizationId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, any>;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface QdrantMetadata {
  organizationId: string;
  teamId: string | null;
  userId: string | null;
  permissions: PermissionLevel[];
  source: IntegrationType;
  documentId: string;
  documentName: string;
  documentUrl: string | null;
  author: string | null;
  lastModified: string;
  mimeType: string | null;
  contentHash: string;
}

// ============================================
// AI Response Types
// ============================================

export interface AIResponse {
  answer: string;
  sources: QuerySource[];
  keyInsights: string[];
  confidenceScore: ConfidenceScore;
  latencyMs: number;
  cached: boolean;
}

export interface ChatRequest {
  query: string;
  userId: string;
  sessionId: string;
  organizationId: string;
  teamId?: string;
  userPermissions: PermissionLevel[];
  previousMessages?: { role: MessageRole; content: string }[];
}

export interface StreamChunk {
  type: 'content' | 'source' | 'insight' | 'confidence' | 'done' | 'error';
  data: any;
}

// ============================================
// UI Types
// ============================================

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string;
  children?: NavItem[];
}

export interface Toast {
  id: string;
  title: string;
  description: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

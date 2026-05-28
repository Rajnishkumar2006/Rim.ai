export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          clerk_id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'owner' | 'admin' | 'member' | 'viewer'
          organization_id: string | null
          team_id: string | null
          created_at: string
          updated_at: string
          last_active_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      organizations: {
        Row: {
          id: string
          clerk_organization_id: string | null
          name: string
          slug: string
          logo: string | null
          plan: 'free' | 'pro' | 'enterprise'
          max_documents: number
          max_queries: number
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['organizations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['organizations']['Insert']>
      }
      organization_members: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          role: 'owner' | 'admin' | 'member' | 'viewer'
          invited_by: string | null
          invited_at: string | null
          joined_at: string
          status: 'active' | 'invited' | 'revoked'
        }
        Insert: Omit<Database['public']['Tables']['organization_members']['Row'], 'id' | 'joined_at'>
        Update: Partial<Database['public']['Tables']['organization_members']['Insert']>
      }
      documents: {
        Row: {
          id: string
          document_id: string
          organization_id: string
          document_name: string
          source: string
          document_url: string | null
          author: string | null
          user_id: string | null
          last_modified: string
          permissions: Json
          mime_type: string | null
          file_size: number | null
          path: string | null
          content_hash: string | null
          indexed_status: 'not-indexed' | 'indexing' | 'indexed' | 'error' | 'reindexing'
          indexed_at: string | null
          chunk_count: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['documents']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['documents']['Insert']>
      }
      document_permissions: {
        Row: {
          id: string
          document_id: string
          user_id: string | null
          team_id: string | null
          organization_id: string
          permission_level: 'read' | 'write' | 'admin' | 'none'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['document_permissions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['document_permissions']['Insert']>
      }
      integrations: {
        Row: {
          id: string
          organization_id: string
          type: string
          connected: boolean
          status: 'idle' | 'syncing' | 'success' | 'error' | 'pending'
          last_sync_at: string | null
          next_sync_at: string | null
          synced_files: number
          total_files: number
          sync_progress: number
          credentials: Json
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['integrations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['integrations']['Insert']>
      }
      sync_logs: {
        Row: {
          id: string
          organization_id: string
          integration_type: string
          status: 'idle' | 'syncing' | 'success' | 'error' | 'pending'
          files_processed: number
          files_indexed: number
          files_failed: number
          error_message: string | null
          started_at: string
          completed_at: string | null
          duration: number | null
        }
        Insert: Omit<Database['public']['Tables']['sync_logs']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['sync_logs']['Insert']>
      }
      query_logs: {
        Row: {
          id: string
          user_id: string
          organization_id: string
          query: string
          response: string | null
          sources: Json | null
          cached: boolean
          latency_ms: number
          session_id: string
          timestamp: string
        }
        Insert: Omit<Database['public']['Tables']['query_logs']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['query_logs']['Insert']>
      }
      chat_sessions: {
        Row: {
          id: string
          user_id: string
          organization_id: string
          title: string
          is_archived: boolean
          is_pinned: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['chat_sessions']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['chat_sessions']['Insert']>
      }
      messages: {
        Row: {
          id: string
          session_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          sources: Json | null
          key_insights: Json | null
          confidence_score: 'high' | 'medium' | 'low'
          timestamp: string
        }
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'timestamp'>
        Update: Partial<Database['public']['Tables']['messages']['Insert']>
      }
      subscriptions: {
        Row: {
          id: string
          organization_id: string
          plan: 'free' | 'pro' | 'enterprise'
          status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete'
          stripe_subscription_id: string | null
          current_period_start: string
          current_period_end: string
          cancel_at_period_end: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>
      }
      analytics: {
        Row: {
          id: string
          organization_id: string
          date: string
          queries_count: number
          avg_latency_ms: number
          cache_hit_rate: number
          documents_indexed: number
          active_users: number
          tokens_used: number
        }
        Insert: Omit<Database['public']['Tables']['analytics']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['analytics']['Insert']>
      }
      workflows: {
        Row: {
          id: string
          organization_id: string
          name: string
          type: 'sync' | 'query' | 'reindex'
          status: 'active' | 'inactive' | 'error' | 'running'
          last_run_at: string | null
          next_run_at: string | null
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['workflows']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['workflows']['Insert']>
      }
      usage_metrics: {
        Row: {
          id: string
          organization_id: string
          period: string
          documents_indexed: number
          ai_queries: number
          token_usage: number
          storage_bytes: number
          api_calls: number
        }
        Insert: Omit<Database['public']['Tables']['usage_metrics']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['usage_metrics']['Insert']>
      }
      api_keys: {
        Row: {
          id: string
          organization_id: string
          name: string
          encrypted_key: string
          permissions: string[]
          last_used_at: string | null
          expires_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['api_keys']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['api_keys']['Insert']>
      }
      audit_logs: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          action: string
          entity_type: string
          entity_id: string
          metadata: Json
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['audit_logs']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['audit_logs']['Insert']>
      }
    }
    Views: {
      document_stats: {
        Row: {
          organization_id: string
          total_documents: number
          indexed_documents: number
          sources_count: number
        }
      }
      user_activity: {
        Row: {
          user_id: string
          organization_id: string
          total_queries: number
          last_query_at: string
        }
      }
    }
    Functions: {
      check_document_access: {
        Args: { doc_id: string; user_id: string; org_id: string }
        Returns: boolean
      }
    }
  }
}

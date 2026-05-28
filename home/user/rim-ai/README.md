# RIM AI — Enterprise AI Knowledge Assistant

<div align="center">

**Your Company Knowledge. Instantly Searchable with AI.**

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e)](https://supabase.com/)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-6c47ff)](https://clerk.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Billing-635bff)](https://stripe.com/)

</div>

## 🚀 Overview

RIM AI is a complete production-ready enterprise AI knowledge assistant that connects company knowledge sources (Google Drive, Notion, Slack, GitHub, Dropbox, OneDrive), syncs documents through n8n workflows, indexes them into Qdrant vector database, and allows users to chat with company knowledge using AI.

## 🏗 Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│   API Routes     │────▶│   n8n Workflow  │
│   (Next.js 15)  │     │   (Next.js)      │     │   (Ingestion)   │
└────────┬────────┘     └────────┬─────────┘     └────────┬────────┘
         │                       │                        │
         ▼                       ▼                        ▼
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Clerk Auth    │     │   Supabase DB    │     │   Qdrant Vector │
│   + Stripe      │     │   + RLS          │     │   + OpenAI      │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

## ✨ Features

### AI Chat System
- Streaming AI responses with markdown support
- Syntax highlighting and source citations
- Confidence scores and key insights
- Chat history and saved conversations
- Semantic search with follow-up suggestions
- Typing animations and AI thinking state

### Document Management
- Searchable document table with filters
- Source-based and status-based filtering
- Document preview drawer with metadata
- Reindex and delete actions
- Permission-aware retrieval

### Integrations
- Google Drive, Notion, Slack, GitHub, Dropbox, OneDrive
- Real-time sync status and progress tracking
- Automated n8n workflows for ingestion
- Error handling and retry logic

### Analytics Dashboard
- Beautiful charts with Recharts (area, bar, pie)
- KPI cards for key metrics
- Query trends and token usage
- Cache performance monitoring
- Sync health tracking

### Admin Panel
- User management with role-based access
- Workflow monitoring
- Audit logs
- Ingestion error tracking
- Vector database status

### Billing
- Stripe subscription management
- Free, Pro ($49/mo), and Enterprise ($299/mo) plans
- Usage tracking and limits
- Upgrade/downgrade flow
- Billing portal

## 🔐 Permission-Aware Retrieval

Every vector stored in Qdrant contains metadata:
```json
{
  "organizationId": "org_123",
  "teamId": "team_456",
  "userId": "user_789",
  "permissions": ["read", "write"],
  "source": "google-drive",
  "documentId": "doc_abc123"
}
```

Before retrieval, the system:
1. Verifies current authenticated user (Clerk JWT)
2. Verifies organization membership (Supabase RLS)
3. Applies metadata filters to Qdrant queries
4. NEVER exposes unauthorized documents

## 📁 Project Structure

```
rim-ai/
├── src/
│   ├── app/
│   │   ├── (auth)/sign-in/[[...sign-in]]/page.tsx
│   │   ├── (auth)/sign-up/[[...sign-up]]/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── chat/page.tsx + loading.tsx
│   │   │   ├── documents/page.tsx + loading.tsx
│   │   │   ├── analytics/page.tsx + loading.tsx
│   │   │   ├── admin/page.tsx
│   │   │   ├── billing/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── integrations/page.tsx
│   │   │   ├── onboarding/page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── pricing/page.tsx
│   │   ├── api/
│   │   │   ├── chat/route.ts
│   │   │   ├── documents/route.ts
│   │   │   ├── integrations/route.ts
│   │   │   ├── sync/route.ts
│   │   │   ├── analytics/route.ts
│   │   │   ├── billing/{checkout,portal}/route.ts
│   │   │   ├── admin/route.ts
│   │   │   ├── permissions/route.ts
│   │   │   └── webhooks/stripe/route.ts
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Landing page
│   │   ├── not-found.tsx
│   │   └── loading.tsx
│   ├── components/
│   │   ├── ui/                    # 14 shadcn-style components
│   │   ├── dashboard/             # Sidebar, header, pages
│   │   ├── landing/               # Hero, features, pricing, etc.
│   │   ├── chat/                  # Chat window, sidebar, sources
│   │   ├── admin/                 # Admin panel
│   │   ├── billing/               # Billing page
│   │   └── shared/                # Command palette, providers, etc.
│   ├── lib/
│   │   ├── services/              # supabase, chat, qdrant, stripe
│   │   ├── stores/                # Zustand stores (auth, chat, UI)
│   │   ├── utils/                 # cn, format, helpers
│   │   ├── types/                 # TypeScript types + DB types
│   │   └── hooks/                 # useAuth, useChat, useDocuments, etc.
│   ├── middleware.ts              # Clerk auth guards
│   └── styles/globals.css
├── supabase/
│   ├── migrations/001_initial_schema.sql
│   └── seed/seed.ts
├── .env.example
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## 🛠 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase project
- Clerk account
- Stripe account
- OpenAI API key
- Qdrant instance
- n8n instance (with workflow imported)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rim-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in all required values in `.env.local`.

4. **Set up Supabase**
   ```bash
   # Run migrations
   npx supabase db push
   
   # Seed development data (optional)
   npm run db:seed
   ```

5. **Set up Clerk**
   - Create a new Clerk application
   - Enable Email/Password, Google OAuth, and GitHub OAuth
   - Enable organization support
   - Add the Clerk keys to `.env.local`

6. **Set up Stripe**
   - Create Stripe products for Free, Pro, and Enterprise plans
   - Add price IDs to `.env.local`
   - Set up webhook endpoint at `/api/webhooks/stripe`

7. **Set up n8n**
   - Import the provided workflow JSON (`final_workflow_n8n.json`)
   - Configure credentials for each integration
   - Set the webhook URLs in `.env.local`

8. **Start the development server**
   ```bash
   npm run dev
   ```

9. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔒 Security

- **Authentication**: Clerk with JWT tokens
- **Authorization**: Role-based access control (owner, admin, member, viewer)
- **Database**: Supabase with Row-Level Security (RLS)
- **Vector Search**: Metadata-filtered Qdrant queries
- **API**: Rate limiting, input validation, CSRF protection
- **Payments**: Stripe with webhook verification
- **API Keys**: Encrypted storage in database

## 🚀 Deployment

### Vercel

1. Connect your repository to Vercel
2. Add all environment variables
3. Deploy!

```bash
vercel --prod
```

### Environment Variables for Production

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `OPENAI_API_KEY` | OpenAI API key |
| `QDRANT_URL` | Qdrant instance URL |
| `QDRANT_API_KEY` | Qdrant API key |
| `COHERE_API_KEY` | Cohere API key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `NEXT_PUBLIC_N8N_CHAT_WEBHOOK` | n8n chat webhook URL |
| `N8N_SYNC_WEBHOOK` | n8n sync webhook URL |
| `N8N_API_KEY` | n8n API key |

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
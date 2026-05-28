"use client";

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'How does RIM AI handle document permissions?', a: 'RIM AI implements true enterprise-grade permission-aware retrieval. Every vector stored in Qdrant contains metadata about organization, team, and user-level permissions. Before any document is retrieved, we verify the current authenticated user's access rights and apply metadata filters to ensure users NEVER see unauthorized documents.' },
  { q: 'Which tools can I connect?', a: 'We currently support Google Drive, Notion, Slack, GitHub, Dropbox, and OneDrive. Our n8n-powered workflows make it easy to add custom integrations as well.' },
  { q: 'How is data synced?', a: 'Documents are synced through automated n8n workflows that run on a schedule (default: every 6 hours). The workflow fetches documents, extracts content, generates embeddings using OpenAI, and stores them in Qdrant vector database with proper metadata for permission filtering.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use Clerk for authentication, Supabase with Row-Level Security for data storage, and all vector embeddings include permission metadata. We also implement JWT validation, encrypted API keys, CSRF protection, and comprehensive audit logging.' },
  { q: 'Can I try it for free?', a: 'Yes! Our Free plan includes 100 indexed documents and 100 AI queries per month. No credit card required to get started.' },
  { q: 'How does the AI chat work?', a: 'Our AI chat uses a RAG (Retrieval Augmented Generation) architecture. When you ask a question, we search your indexed documents using semantic similarity, rerank results with Cohere, and then use GPT-4 to synthesize an answer with proper source citations.' },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">Frequently asked questions</h2>
          <p className="mt-4 text-lg text-muted-foreground">Everything you need to know about RIM AI.</p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <FAQItem key={i} question={faq.q} answer={faq.a} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({ question, answer, delay }: { question: string; answer: string; delay: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="border rounded-2xl overflow-hidden"
    >
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left hover:bg-muted/50 transition-colors">
        <span className="font-medium">{question}</span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">{answer}</div>
      )}
    </motion.div>
  );
}

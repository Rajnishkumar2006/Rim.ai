"use client";

import { motion } from 'framer-motion';
import { Search, Shield, Zap, Brain, Database, Link, BarChart3, Users } from 'lucide-react';

const features = [
  { icon: Search, title: 'Semantic Search', description: 'Find exactly what you need across all your company data with AI-powered search that understands context.' },
  { icon: Shield, title: 'Permission-Aware', description: 'Enterprise-grade security ensures users only access documents they have permission to see.' },
  { icon: Zap, title: 'Real-time Sync', description: 'Automatically sync documents from Google Drive, Notion, Slack, GitHub, and more.' },
  { icon: Brain, title: 'AI Chat', description: 'Ask questions in natural language and get synthesized answers with source citations.' },
  { icon: Database, title: 'Vector Database', description: 'Powered by Qdrant vector database with OpenAI embeddings and Cohere reranking.' },
  { icon: Link, title: '6+ Integrations', description: 'Connect all your tools in minutes with our pre-built integration workflows.' },
  { icon: BarChart3, title: 'Analytics Dashboard', description: 'Monitor usage, sync health, and AI performance with beautiful real-time analytics.' },
  { icon: Users, title: 'Team Collaboration', description: 'Share knowledge across teams with organization-level controls and permissions.' },
];

export function FeaturesGrid() {
  return (
    <section id="features" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">Everything you need to unlock company knowledge</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            From AI-powered search to enterprise security, RIM AI has everything your team needs.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group p-6 rounded-2xl border bg-card hover:border-rim-500/50 hover:shadow-lg hover:shadow-rim-500/5 transition-all duration-300 cursor-default"
            >
              <div className="w-10 h-10 rounded-xl bg-rim-500/10 flex items-center justify-center mb-4 group-hover:bg-rim-500/20 transition-colors">
                <feature.icon className="w-5 h-5 text-rim-500" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

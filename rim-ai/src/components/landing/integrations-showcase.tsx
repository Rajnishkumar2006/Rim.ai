"use client";

import { motion } from 'framer-motion';
import { FileText, MessageSquare, GitBranch, Cloud, Database } from 'lucide-react';

const integrations = [
  { name: 'Google Drive', icon: FileText, color: 'text-green-500', bgColor: 'bg-green-500/10', description: 'Docs, Sheets, Slides & more' },
  { name: 'Notion', icon: Database, color: 'text-gray-600 dark:text-gray-400', bgColor: 'bg-gray-500/10', description: 'Pages, databases & wikis' },
  { name: 'Slack', icon: MessageSquare, color: 'text-purple-500', bgColor: 'bg-purple-500/10', description: 'Channels, threads & files' },
  { name: 'GitHub', icon: GitBranch, color: 'text-gray-800 dark:text-gray-200', bgColor: 'bg-gray-500/10', description: 'Repositories, issues & PRs' },
  { name: 'Dropbox', icon: Cloud, color: 'text-blue-500', bgColor: 'bg-blue-500/10', description: 'Shared files & folders' },
  { name: 'OneDrive', icon: Cloud, color: 'text-blue-600', bgColor: 'bg-blue-500/10', description: 'Microsoft 365 documents' },
];

export function IntegrationsShowcase() {
  return (
    <section id="integrations" className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">Connect all your knowledge sources</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Seamlessly integrate with the tools your team already uses. Our n8n-powered workflows handle the rest.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {integrations.map((integration, i) => (
            <motion.div
              key={integration.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group p-6 rounded-2xl border bg-card hover:border-rim-500/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl ${integration.bgColor} flex items-center justify-center`}>
                  <integration.icon className={`w-6 h-6 ${integration.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{integration.name}</h3>
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-xs text-green-500">Connected</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

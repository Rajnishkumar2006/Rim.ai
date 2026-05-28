"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Sparkles, Search, Shield, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LandingHero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-rim-500/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-rim-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-rim-600/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 dot-grid opacity-30" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rim-500/10 border border-rim-500/20 text-rim-500 text-sm font-medium mb-6"
          >
            <Sparkles className="w-4 h-4" />
            Powered by Enterprise AI
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight max-w-4xl mx-auto">
            <span className="block">Your Company Knowledge.</span>
            <span className="block gradient-text mt-2">Instantly Searchable with AI.</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Connect all your documents, chats, and internal tools into one intelligent AI workspace. Search, discover, and leverage your company knowledge effortlessly.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/sign-up">
              <Button size="xl" className="gradient-bg h-12 px-8 text-base">
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="xl" className="h-12 px-8 text-base">
                See How It Works
              </Button>
            </Link>
          </div>

          {/* Feature badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-500" />
              <span>Enterprise Security</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span>Instant Search</span>
            </div>
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-rim-500" />
              <span>AI-Powered RAG</span>
            </div>
          </motion.div>

          {/* Preview mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mt-16 relative max-w-5xl mx-auto"
          >
            <div className="rounded-2xl border bg-card shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-1 rounded-lg bg-background border text-xs text-muted-foreground">
                    <Search className="w-3 h-3" />
                    rim-ai.app/chat
                  </div>
                </div>
              </div>
              <div className="p-6 bg-gradient-to-b from-muted/20 to-muted/5 min-h-[300px] flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl gradient-bg mx-auto flex items-center justify-center shadow-lg">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-muted-foreground text-sm">Ask anything about your company knowledge</p>
                  <div className="flex gap-2 justify-center">
                    <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">What is our Q4 strategy?</span>
                    <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">Summarize the meeting notes</span>
                    <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">Find API docs</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -inset-4 bg-gradient-to-r from-rim-500/20 via-purple-500/20 to-rim-500/20 rounded-3xl blur-2xl -z-10" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

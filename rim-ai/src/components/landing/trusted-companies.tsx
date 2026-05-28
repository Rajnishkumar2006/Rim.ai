"use client";

import { motion } from 'framer-motion';

const companies = [
  { name: 'Vercel', color: 'text-foreground' },
  { name: 'Stripe', color: 'text-rim-500' },
  { name: 'Notion', color: 'text-foreground' },
  { name: 'Linear', color: 'text-foreground' },
  { name: 'Figma', color: 'text-foreground' },
  { name: 'GitHub', color: 'text-foreground' },
];

export function TrustedCompanies() {
  return (
    <section className="py-16 border-t border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-muted-foreground mb-8">Trusted by forward-thinking companies</p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {companies.map((company, i) => (
            <motion.div
              key={company.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`text-xl font-bold ${company.color} opacity-60 hover:opacity-100 transition-opacity cursor-default`}
            >
              {company.name}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

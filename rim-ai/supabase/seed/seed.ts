// Seed script for development
// Run with: npx tsx supabase/seed/seed.ts

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seed() {
  console.log('🌱 Seeding database...');

  // Create test organization
  const { data: org, error: orgError } = await supabase
    .from('organizations')
    .insert({
      name: 'Test Organization',
      slug: 'test-org',
      plan: 'pro',
      max_documents: 10000,
      max_queries: 999999,
    })
    .select()
    .single();

  if (orgError) {
    console.error('Error creating organization:', orgError);
    return;
  }

  console.log('✅ Created organization:', org.name);

  // Create test integrations
  const integrationTypes = ['google-drive', 'notion', 'slack', 'github', 'dropbox', 'onedrive'];
  
  for (const type of integrationTypes) {
    const { error } = await supabase
      .from('integrations')
      .insert({
        organization_id: org.id,
        type,
        connected: type === 'google-drive' || type === 'notion',
        status: type === 'google-drive' || type === 'notion' ? 'success' : 'idle',
        synced_files: type === 'google-drive' ? 342 : type === 'notion' ? 189 : 0,
        total_files: type === 'google-drive' ? 350 : type === 'notion' ? 190 : 0,
        sync_progress: type === 'google-drive' ? 98 : type === 'notion' ? 100 : 0,
      });

    if (error) {
      console.error(`Error creating ${type} integration:`, error);
    } else {
      console.log(`✅ Created ${type} integration`);
    }
  }

  // Create test analytics
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    await supabase.from('analytics').insert({
      organization_id: org.id,
      date: date.toISOString().split('T')[0],
      queries_count: Math.floor(Math.random() * 50) + 10,
      avg_latency_ms: Math.floor(Math.random() * 500) + 200,
      cache_hit_rate: Math.random() * 0.3 + 0.2,
      documents_indexed: Math.floor(Math.random() * 10) + 5,
      active_users: Math.floor(Math.random() * 10) + 1,
      tokens_used: Math.floor(Math.random() * 50000) + 10000,
    });
  }

  console.log('✅ Created analytics data');

  // Create test workflow
  await supabase.from('workflows').insert({
    organization_id: org.id,
    name: 'Daily Document Sync',
    type: 'sync',
    status: 'active',
    config: { schedule: '0 */6 * * *', sources: integrationTypes },
  });

  console.log('✅ Created workflow');

  console.log('\n🎉 Database seeded successfully!');
}

seed().catch(console.error);

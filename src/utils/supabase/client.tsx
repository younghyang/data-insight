import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// 🔒 GLOBAL singleton pattern - prevents multiple instances across hot reloads
declare global {
  var __supabaseClient: SupabaseClient | undefined;
}

/**
 * Get or create a singleton Supabase client instance
 * This prevents multiple auth listeners and ensures session consistency
 * Uses global window object to survive hot module reloading in development
 */
export function getSupabaseClient(): SupabaseClient {
  if (!globalThis.__supabaseClient) {
    globalThis.__supabaseClient = createClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce', // Use PKCE flow (recommended for web apps)
        },
      }
    );
    console.log('✅ Created singleton Supabase client instance', {
      projectUrl: `https://${projectId}.supabase.co`,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce'
    });
  }
  return globalThis.__supabaseClient;
}
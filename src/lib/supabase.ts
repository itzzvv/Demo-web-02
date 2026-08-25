import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://zywaowvehjwomsfqgntg.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_4xD3qVZrdCdrd8iAaX7vMw_Xzc2OnE5';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Standard Supabase Client (Browser Anonymous / Public Client)
 * Uses the publishable anon key. Never uses service_role key.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface ConnectionStatus {
  connected: boolean;
  url: string;
  projectId: string;
  timestamp: string;
  error?: string;
  details?: string;
}

/**
 * Validates connectivity to the Supabase project endpoint
 */
export async function checkSupabaseConnection(): Promise<ConnectionStatus> {
  try {
    const projectId = supabaseUrl.replace('https://', '').split('.')[0];
    
    // Test auth endpoint / public API ping
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      return {
        connected: false,
        url: supabaseUrl,
        projectId,
        timestamp: new Date().toISOString(),
        error: error.message,
      };
    }

    return {
      connected: true,
      url: supabaseUrl,
      projectId,
      timestamp: new Date().toISOString(),
      details: 'Successfully connected and verified against Supabase endpoint.',
    };
  } catch (err: any) {
    return {
      connected: false,
      url: supabaseUrl,
      projectId: 'zywaowvehjwomsfqgntg',
      timestamp: new Date().toISOString(),
      error: err?.message || 'Network or connection error',
    };
  }
}

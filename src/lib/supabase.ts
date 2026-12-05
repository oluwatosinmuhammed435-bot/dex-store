/**
 * DEX STORES — Supabase Client & Security Configuration
 *
 * Security Invariants:
 * 1. Consumes ONLY the public Anonymous / Publishable Key (`VITE_SUPABASE_ANON_KEY`).
 * 2. Never imports or references a Service Role Key on the client.
 * 3. Administrator authorization strictly evaluates `app_metadata`
 *    (`role === 'admin'`, `roles.includes('admin')`, or `is_admin`).
 *    `user_metadata` is untrusted and completely ignored.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  ADMIN_AUTH_STORAGE_KEY,
  checkIsAdmin,
  isSupabaseConfigured,
  supabaseAnonKey,
  supabaseUrl,
} from './supabaseConfig';

export { checkIsAdmin, isSupabaseConfigured };

const fallbackUrl = 'https://placeholder-project.supabase.co';
const fallbackKey = 'placeholder-anon-key';

export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured() ? supabaseUrl : fallbackUrl,
  isSupabaseConfigured() ? supabaseAnonKey : fallbackKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: ADMIN_AUTH_STORAGE_KEY,
    },
  }
);

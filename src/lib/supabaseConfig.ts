/**
 * DEX STORES — Lightweight Supabase Config, Public REST Helper & Admin Role Check
 *
 * Kept free of `@supabase/supabase-js` runtime imports so public storefront routes
 * do not download or evaluate the full Auth/Realtime/Storage SDK unnecessarily.
 */

import type { SupabaseClient, User } from '@supabase/supabase-js';

export const ADMIN_AUTH_STORAGE_KEY = 'dex_stores_admin_auth_v1';

const env =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : typeof process !== 'undefined' && process.env
    ? (process.env as unknown as Record<string, string>)
    : ({} as Record<string, string>);

export const supabaseUrl = env.VITE_SUPABASE_URL || '';
export const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes('your-project') &&
      !supabaseAnonKey.includes('your-anon')
  );
};

/**
 * Validates whether a given authenticated user possesses the trusted administrator role.
 * IMPORTANT: Evaluates ONLY `app_metadata`. Never checks `user_metadata`.
 */
export function checkIsAdmin(user: User | null | undefined): boolean {
  if (!user || !user.app_metadata) {
    return false;
  }

  const appMeta = user.app_metadata as Record<string, unknown>;

  // 1. Singular role: case-insensitive string or array
  if (typeof appMeta.role === 'string' && appMeta.role.trim().toLowerCase() === 'admin') {
    return true;
  }
  if (
    Array.isArray(appMeta.role) &&
    appMeta.role.some((r) => typeof r === 'string' && r.trim().toLowerCase() === 'admin')
  ) {
    return true;
  }

  // 2. Plural roles: array or string
  if (
    Array.isArray(appMeta.roles) &&
    appMeta.roles.some((r) => typeof r === 'string' && r.trim().toLowerCase() === 'admin')
  ) {
    return true;
  }
  if (typeof appMeta.roles === 'string' && appMeta.roles.trim().toLowerCase() === 'admin') {
    return true;
  }

  // 3. Explicit boolean/string is_admin flag
  if (
    appMeta.is_admin === true ||
    appMeta.is_admin === 'true' ||
    appMeta.is_admin === '1' ||
    appMeta.is_admin === 't'
  ) {
    return true;
  }

  return false;
}

/**
 * Checks whether a persisted admin auth session exists in browser storage
 * or auth/recovery parameters are present in the current URL.
 */
export function shouldInitializeAdminAuth(pathname?: string): boolean {
  if (typeof window === 'undefined') return false;
  const path = pathname ?? window.location.pathname;
  if (path.startsWith('/admin')) return true;

  const hash = window.location.hash || '';
  const search = window.location.search || '';
  if (
    hash.includes('access_token=') ||
    hash.includes('type=recovery') ||
    search.includes('code=') ||
    search.includes('type=recovery')
  ) {
    return true;
  }

  try {
    const raw = window.localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
    return Boolean(raw && raw.length > 2 && raw !== 'null');
  } catch {
    return false;
  }
}

let cachedClientPromise: Promise<SupabaseClient> | null = null;

/**
 * Lazily imports and initializes the full Supabase SDK only when needed
 * (admin routes, active admin sessions, or admin write operations).
 */
export function getSupabaseClient(): Promise<SupabaseClient> {
  if (!cachedClientPromise) {
    cachedClientPromise = import('./supabase').then((m) => m.supabase);
  }
  return cachedClientPromise;
}

/**
 * Executes a lightweight read-only PostgREST GET request using the public anon key,
 * enforcing the exact same Supabase RLS policies without bundling `@supabase/supabase-js`.
 */
export async function publicSupabaseGet<T>(
  restPathAndQuery: string,
  signal?: AbortSignal
): Promise<{ data: T | null; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { data: null };
  }

  const baseUrl = supabaseUrl.replace(/\/+$/, '');
  const url = `${baseUrl}/rest/v1/${restPathAndQuery}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.message) errMsg = String(errBody.message);
    } catch {
      // Ignore JSON parse errors on error body
    }
    return { data: null, error: errMsg };
  }

  const data = (await response.json()) as T;
  return { data };
}

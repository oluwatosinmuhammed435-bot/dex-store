import type { CategoryItem, Product, StoreConfig } from '../data/storeData';
import { isSupabaseConfigured } from '../lib/supabaseConfig';

const CACHE_KEY = 'dex_stores_catalog_swr_v1';
const CACHE_VERSION = 1;
// Instant hydration window; live background revalidation still always checks Supabase
const MAX_HYDRATE_AGE_MS = 10 * 60 * 1000;

export interface CachedStorefrontSnapshot {
  version: number;
  timestamp: number;
  products: Product[];
  categories: CategoryItem[];
  storeConfig: StoreConfig;
}

export function readStorefrontCache(): CachedStorefrontSnapshot | null {
  if (typeof window === 'undefined' || !isSupabaseConfigured()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedStorefrontSnapshot;
    if (
      !parsed ||
      parsed.version !== CACHE_VERSION ||
      typeof parsed.timestamp !== 'number' ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.categories) ||
      !parsed.storeConfig
    ) {
      return null;
    }

    if (Date.now() - parsed.timestamp > MAX_HYDRATE_AGE_MS) {
      return null;
    }

    return {
      ...parsed,
      products: parsed.products.filter((p) => p && !p.isSample),
      categories: parsed.categories.filter((c) => c && !c.isSample),
    };
  } catch {
    return null;
  }
}

export function writeStorefrontCache(snapshot: {
  products: Product[];
  categories: CategoryItem[];
  storeConfig: StoreConfig;
}): void {
  if (typeof window === 'undefined' || !isSupabaseConfigured()) {
    return;
  }

  try {
    const payload: CachedStorefrontSnapshot = {
      version: CACHE_VERSION,
      timestamp: Date.now(),
      products: snapshot.products,
      categories: snapshot.categories,
      storeConfig: snapshot.storeConfig,
    };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota / privacy mode storage errors
  }
}

export function clearStorefrontCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore
  }
}

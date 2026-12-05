import React, {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  STORE_CONFIG,
  type CategoryItem,
  type Product,
  type StoreConfig,
} from '../data/storeData';
import {
  fetchStorefrontCategories,
  fetchStorefrontProductsWithStatus,
  fetchStoreSettings,
  resolveWhatsAppDisplay,
} from '../utils/productService';
import {
  clearStorefrontCache,
  readStorefrontCache,
  writeStorefrontCache,
} from '../utils/storeCache';

interface StoreDataContextValue {
  products: Product[];
  categories: CategoryItem[];
  storeConfig: StoreConfig;
  isLoading: boolean;
  error: string | null;
  hasLiveProducts: boolean;
  hasLiveCategories: boolean;
  refreshStoreData: () => Promise<void>;
}

const StoreDataContext = createContext<StoreDataContextValue | undefined>(undefined);

const DEFAULT_CONFIG: StoreConfig = {
  ...STORE_CONFIG,
  whatsappDisplayPlaceholder: resolveWhatsAppDisplay(
    undefined,
    STORE_CONFIG.whatsappNumber,
    STORE_CONFIG.whatsappDisplayPlaceholder
  ),
  sampleInventoryNotice: '',
};

const REVALIDATE_VISIBILITY_INTERVAL_MS = 30_000;
const SYNC_CHANNEL_NAME = 'dex_stores_catalog_sync';

function computeSnapshotSignature(
  products: Product[],
  categories: CategoryItem[],
  storeConfig: StoreConfig
): string {
  const prodKey = products
    .map((p) => `${p.id}:${p.updatedAt ?? ''}:${p.priceNgn}:${p.availability}:${p.stockQuantity ?? ''}:${p.featured ? 1 : 0}`)
    .join('|');
  const catKey = categories
    .map((c) => `${c.id}:${c.slug}:${c.name}:${c.image}`)
    .join('|');
  const cfgKey = `${storeConfig.brandName}|${storeConfig.whatsappNumber}|${storeConfig.emailPlaceholder}`;
  return `${products.length}#${prodKey}#${catKey}#${cfgKey}`;
}

function scheduleCacheWrite(snapshot: {
  products: Product[];
  categories: CategoryItem[];
  storeConfig: StoreConfig;
}): void {
  const write = () => writeStorefrontCache(snapshot);
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(write, { timeout: 1500 });
  } else {
    globalThis.setTimeout(write, 400);
  }
}

export const StoreDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialCache = useRef(readStorefrontCache());

  const [products, setProducts] = useState<Product[]>(
    () => initialCache.current?.products ?? []
  );
  const [categories, setCategories] = useState<CategoryItem[]>(
    () => initialCache.current?.categories ?? []
  );
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(
    () => initialCache.current?.storeConfig ?? DEFAULT_CONFIG
  );
  const [isLoading, setIsLoading] = useState(() => !initialCache.current);
  const [error, setError] = useState<string | null>(null);
  const [hasLiveProducts, setHasLiveProducts] = useState(
    () => (initialCache.current?.products.length ?? 0) > 0
  );
  const [hasLiveCategories, setHasLiveCategories] = useState(
    () => (initialCache.current?.categories.length ?? 0) > 0
  );

  const lastSyncedAtRef = useRef<number>(0);
  const lastSignatureRef = useRef<string>(
    initialCache.current
      ? computeSnapshotSignature(
          initialCache.current.products,
          initialCache.current.categories,
          initialCache.current.storeConfig
        )
      : ''
  );

  const fetchAndSync = useCallback(
    async (options: { silent?: boolean; broadcast?: boolean } = {}) => {
      const { silent = false, broadcast = false } = options;

      if (!silent) {
        setIsLoading((prev) => prev || lastSignatureRef.current === '');
        setError(null);
      }

      if (broadcast) {
        clearStorefrontCache();
      }

      try {
        const [prodResult, catResult, settingsResult] = await Promise.all([
          fetchStorefrontProductsWithStatus(),
          fetchStorefrontCategories(),
          fetchStoreSettings(),
        ]);

        const nextProducts = prodResult.products;
        const nextCategories = catResult.categories;
        const nextConfig = settingsResult.config;
        const nextError = prodResult.error || catResult.error || null;

        // Avoid breaking hydrated view on transient network outage
        if (nextError && nextProducts.length === 0 && lastSignatureRef.current !== '') {
          setError(nextError);
          return;
        }

        const nextSig = computeSnapshotSignature(nextProducts, nextCategories, nextConfig);

        if (nextSig !== lastSignatureRef.current) {
          lastSignatureRef.current = nextSig;
          startTransition(() => {
            setProducts(nextProducts);
            setHasLiveProducts(nextProducts.length > 0);
            setCategories(nextCategories);
            setHasLiveCategories(catResult.hasLiveCategories);
            setStoreConfig(nextConfig);
            setError(nextError);
            setIsLoading(false);
          });
        } else {
          setError(nextError);
          setIsLoading(false);
        }

        lastSyncedAtRef.current = Date.now();

        if (!nextError) {
          scheduleCacheWrite({
            products: nextProducts,
            categories: nextCategories,
            storeConfig: nextConfig,
          });
        }

        if (broadcast && typeof BroadcastChannel !== 'undefined') {
          try {
            const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
            channel.postMessage({ type: 'refresh', at: Date.now() });
            channel.close();
          } catch {
            // Ignore BroadcastChannel unavailability
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not load store data';
        console.warn('Error hydrating StoreDataContext:', err);
        setError(message);
        setIsLoading(false);
      }
    },
    []
  );

  const refreshStoreData = useCallback(async () => {
    await fetchAndSync({ silent: false, broadcast: true });
  }, [fetchAndSync]);

  useEffect(() => {
    // Always revalidate live data from Supabase (silently if SWR cache already hydrated)
    void fetchAndSync({ silent: Boolean(initialCache.current) });
  }, [fetchAndSync]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastSyncedAtRef.current > REVALIDATE_VISIBILITY_INTERVAL_MS
      ) {
        void fetchAndSync({ silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.onmessage = () => {
          void fetchAndSync({ silent: true });
        };
      } catch {
        channel = null;
      }
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      channel?.close();
    };
  }, [fetchAndSync]);

  const value = useMemo<StoreDataContextValue>(
    () => ({
      products,
      categories,
      storeConfig,
      isLoading,
      error,
      hasLiveProducts,
      hasLiveCategories,
      refreshStoreData,
    }),
    [
      products,
      categories,
      storeConfig,
      isLoading,
      error,
      hasLiveProducts,
      hasLiveCategories,
      refreshStoreData,
    ]
  );

  return <StoreDataContext.Provider value={value}>{children}</StoreDataContext.Provider>;
};

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext);
  if (!ctx) {
    throw new Error('useStoreData must be used within a StoreDataProvider');
  }
  return ctx;
}

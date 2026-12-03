import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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

export const StoreDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => ({
    ...STORE_CONFIG,
    whatsappDisplayPlaceholder: resolveWhatsAppDisplay(
      undefined,
      STORE_CONFIG.whatsappNumber,
      STORE_CONFIG.whatsappDisplayPlaceholder
    ),
    sampleInventoryNotice: '',
  }));
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLiveProducts, setHasLiveProducts] = useState(false);
  const [hasLiveCategories, setHasLiveCategories] = useState(false);

  const refreshStoreData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [prodResult, catResult, settingsResult] = await Promise.all([
        fetchStorefrontProductsWithStatus(),
        fetchStorefrontCategories(),
        fetchStoreSettings(),
      ]);

      setProducts(prodResult.products);
      setHasLiveProducts(prodResult.products.length > 0);

      setCategories(catResult.categories);
      setHasLiveCategories(catResult.hasLiveCategories);

      setStoreConfig(settingsResult.config);
      setError(prodResult.error || catResult.error || null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not load store data';
      console.warn('Error hydrating StoreDataContext:', err);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  return (
    <StoreDataContext.Provider
      value={{
        products,
        categories,
        storeConfig,
        isLoading,
        error,
        hasLiveProducts,
        hasLiveCategories,
        refreshStoreData,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
};

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext);
  if (!ctx) {
    throw new Error('useStoreData must be used within a StoreDataProvider');
  }
  return ctx;
}

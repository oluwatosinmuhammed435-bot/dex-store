import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { type Product } from '../data/storeData';
import { isSupabaseConfigured } from '../lib/supabaseConfig';
import {
  addItemToCart,
  calculateCartTotals,
  CartItem,
  removeCartItem,
  updateCartItemQuantity,
} from '../utils/catalogue';
import { useStoreData } from './StoreDataContext';

const STORAGE_KEY = 'dex_stores_cart_v1';

interface StoredCartEntry {
  productId: string;
  quantity: number;
  product?: Product;
}

interface CartActionsValue {
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

interface CartDrawerValue {
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

interface CartItemsStateValue {
  items: CartItem[];
  totalItems: number;
  subtotalNgn: number;
  getItemQuantity: (productId: string) => number;
}

interface CartContextValue
  extends CartItemsStateValue,
    CartActionsValue,
    CartDrawerValue {
  lastAddedMessage: string | null;
}

const CartItemsContext = createContext<CartItemsStateValue | undefined>(undefined);
const CartActionsContext = createContext<CartActionsValue | undefined>(undefined);
const CartDrawerContext = createContext<CartDrawerValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products: liveCatalogProducts, isLoading: isStoreLoading, error: storeError } =
    useStoreData();

  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed: StoredCartEntry[] = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      const hydrated: CartItem[] = [];
      for (const entry of parsed) {
        const found = entry.product;
        if (found && !found.isSample && entry.quantity > 0) {
          hydrated.push({ product: found, quantity: Math.min(99, entry.quantity) });
        }
      }
      return hydrated;
    } catch {
      return [];
    }
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Sync cart items whenever authoritative storefront catalogue refreshes
  // Ensures edited prices, titles, images, availability, or deleted/unpublished items stay accurate
  useEffect(() => {
    if (isStoreLoading) return;

    const configured = isSupabaseConfigured();
    const productById = new Map<string, Product>();
    for (const p of liveCatalogProducts) {
      productById.set(p.id, p);
    }

    setItems((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next: CartItem[] = [];

      for (const item of prev) {
        if (item.product.isSample) {
          changed = true;
          continue;
        }

        if (productById.size > 0) {
          const match = productById.get(item.product.id);
          if (match) {
            if (
              match.priceNgn !== item.product.priceNgn ||
              match.name !== item.product.name ||
              match.image !== item.product.image ||
              match.availability !== item.product.availability ||
              match.category !== item.product.category ||
              match.stockQuantity !== item.product.stockQuantity
            ) {
              changed = true;
              next.push({ ...item, product: match });
            } else {
              next.push(item);
            }
          } else if (configured && !storeError) {
            // Product was unpublished or deleted by admin
            changed = true;
          } else {
            next.push(item);
          }
        } else if (configured && !storeError) {
          // Live database is connected and currently has zero active products
          changed = true;
        } else {
          next.push(item);
        }
      }

      return changed ? next : prev;
    });
  }, [liveCatalogProducts, isStoreLoading, storeError]);

  useEffect(() => {
    try {
      const serializable: StoredCartEntry[] = items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        product: item.product,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, openDrawer = false) => {
      setItems((prev) => addItemToCart(prev, product, quantity));
      if (openDrawer) {
        setIsCartDrawerOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => updateCartItemQuantity(prev, productId, quantity));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => removeCartItem(prev, productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const quantityById = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.product.id, item.quantity);
    }
    return map;
  }, [items]);

  const getItemQuantity = useCallback(
    (productId: string): number => quantityById.get(productId) ?? 0,
    [quantityById]
  );

  const { totalItems, subtotalNgn } = useMemo(() => calculateCartTotals(items), [items]);

  const itemsValue = useMemo<CartItemsStateValue>(
    () => ({
      items,
      totalItems,
      subtotalNgn,
      getItemQuantity,
    }),
    [items, totalItems, subtotalNgn, getItemQuantity]
  );

  const actionsValue = useMemo<CartActionsValue>(
    () => ({
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [addToCart, updateQuantity, removeFromCart, clearCart]
  );

  const drawerValue = useMemo<CartDrawerValue>(
    () => ({
      isCartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
    }),
    [isCartDrawerOpen, openCartDrawer, closeCartDrawer]
  );

  return (
    <CartActionsContext.Provider value={actionsValue}>
      <CartDrawerContext.Provider value={drawerValue}>
        <CartItemsContext.Provider value={itemsValue}>
          {children}
        </CartItemsContext.Provider>
      </CartDrawerContext.Provider>
    </CartActionsContext.Provider>
  );
};

export function useCartActions(): CartActionsValue {
  const ctx = useContext(CartActionsContext);
  if (!ctx) {
    throw new Error('useCartActions must be used within a CartProvider');
  }
  return ctx;
}

export function useCartDrawer(): CartDrawerValue {
  const ctx = useContext(CartDrawerContext);
  if (!ctx) {
    throw new Error('useCartDrawer must be used within a CartProvider');
  }
  return ctx;
}

export function useCartItemQuantity(productId: string): number {
  const ctx = useContext(CartItemsContext);
  if (!ctx) {
    throw new Error('useCartItemQuantity must be used within a CartProvider');
  }
  return ctx.getItemQuantity(productId);
}

export function useCart(): CartContextValue {
  const itemsCtx = useContext(CartItemsContext);
  const actionsCtx = useContext(CartActionsContext);
  const drawerCtx = useContext(CartDrawerContext);
  if (!itemsCtx || !actionsCtx || !drawerCtx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return useMemo(
    () => ({
      ...itemsCtx,
      ...actionsCtx,
      ...drawerCtx,
      lastAddedMessage: null,
    }),
    [itemsCtx, actionsCtx, drawerCtx]
  );
}

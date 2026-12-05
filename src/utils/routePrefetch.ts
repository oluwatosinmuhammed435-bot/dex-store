/**
 * Route-level dynamic import loaders and idle/intent prefetch helpers.
 * Keeps initial bundle lean while making route transitions feel instant.
 */

export const loadCataloguePage = () => import('../pages/CataloguePage');
export const loadProductDetailsPage = () => import('../pages/ProductDetailsPage');
export const loadCategoriesPage = () => import('../pages/CategoriesPage');
export const loadCartPage = () => import('../pages/CartPage');
export const loadAboutPage = () => import('../pages/AboutPage');
export const loadContactPage = () => import('../pages/ContactPage');
export const loadNotFoundPage = () => import('../pages/NotFoundPage');

export const loadAdminLogin = () => import('../pages/admin/Login');
export const loadAdminResetPassword = () => import('../pages/admin/ResetPassword');
export const loadAdminGuard = () => import('../components/AdminGuard');
export const loadAdminLayout = () => import('../layouts/AdminLayout');
export const loadAdminDashboard = () => import('../pages/admin/Dashboard');
export const loadAdminProducts = () => import('../pages/admin/Products');
export const loadAdminProductForm = () => import('../pages/admin/ProductForm');
export const loadAdminCategories = () => import('../pages/admin/Categories');
export const loadAdminSettings = () => import('../pages/admin/Settings');

const prefetchedKeys = new Set<string>();

function resolveLoaderKey(path: string): [string, () => Promise<unknown>] | null {
  const clean = path.split('?')[0].split('#')[0];
  if (clean === '/shop') return ['/shop', loadCataloguePage];
  if (clean === '/categories') return ['/categories', loadCategoriesPage];
  if (clean.startsWith('/product/')) return ['/product', loadProductDetailsPage];
  if (clean === '/cart') return ['/cart', loadCartPage];
  if (clean === '/about') return ['/about', loadAboutPage];
  if (clean === '/contact') return ['/contact', loadContactPage];
  if (clean === '/admin/login') return ['/admin/login', loadAdminLogin];
  if (clean === '/admin') {
    return ['/admin', () => Promise.all([loadAdminGuard(), loadAdminLayout(), loadAdminDashboard()])];
  }
  if (clean === '/admin/products') {
    return ['/admin/products', loadAdminProducts];
  }
  if (clean === '/admin/products/new' || clean.endsWith('/edit')) {
    return ['/admin/product-form', loadAdminProductForm];
  }
  if (clean === '/admin/categories') return ['/admin/categories', loadAdminCategories];
  if (clean === '/admin/settings') return ['/admin/settings', loadAdminSettings];
  return null;
}

export function prefetchRoute(path: string): void {
  if (typeof window === 'undefined') return;
  const match = resolveLoaderKey(path);
  if (!match) return;
  const [key, loader] = match;
  if (prefetchedKeys.has(key)) return;
  prefetchedKeys.add(key);
  loader().catch(() => {
    prefetchedKeys.delete(key);
  });
}

export function scheduleIdleStorefrontPrefetch(currentPath: string): () => void {
  if (typeof window === 'undefined') return () => {};

  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') {
    return () => {};
  }

  const run = () => {
    if (currentPath !== '/shop') prefetchRoute('/shop');
    if (!currentPath.startsWith('/product/')) prefetchRoute('/product/prefetch');
    if (currentPath !== '/categories') prefetchRoute('/categories');
  };

  const timer = globalThis.setTimeout(() => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 3000 });
    } else {
      run();
    }
  }, 4500);
  return () => globalThis.clearTimeout(timer);
}

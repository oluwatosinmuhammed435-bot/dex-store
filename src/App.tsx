import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StoreDataProvider } from './context/StoreDataContext';
import { ToastProvider } from './context/ToastContext';
import { StoreLayout } from './layouts/StoreLayout';
import { HomePage } from './pages/HomePage';
import {
  loadAboutPage,
  loadAdminCategories,
  loadAdminDashboard,
  loadAdminGuard,
  loadAdminLayout,
  loadAdminLogin,
  loadAdminProductForm,
  loadAdminProducts,
  loadAdminResetPassword,
  loadAdminSettings,
  loadCartPage,
  loadCataloguePage,
  loadCategoriesPage,
  loadContactPage,
  loadNotFoundPage,
  loadProductDetailsPage,
} from './utils/routePrefetch';

// Lazy-loaded storefront routes
const CataloguePage = lazy(() =>
  loadCataloguePage().then((m) => ({ default: m.CataloguePage }))
);
const ProductDetailsPage = lazy(() =>
  loadProductDetailsPage().then((m) => ({ default: m.ProductDetailsPage }))
);
const CategoriesPage = lazy(() =>
  loadCategoriesPage().then((m) => ({ default: m.CategoriesPage }))
);
const CartPage = lazy(() => loadCartPage().then((m) => ({ default: m.CartPage })));
const AboutPage = lazy(() => loadAboutPage().then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => loadContactPage().then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() =>
  loadNotFoundPage().then((m) => ({ default: m.NotFoundPage }))
);

// Lazy-loaded admin shell & routes (completely excluded from public storefront initial bundle)
const AdminGuard = lazy(() => loadAdminGuard().then((m) => ({ default: m.AdminGuard })));
const AdminLayout = lazy(() =>
  loadAdminLayout().then((m) => ({ default: m.AdminLayout }))
);
const AdminLogin = lazy(() => loadAdminLogin().then((m) => ({ default: m.AdminLogin })));
const AdminResetPassword = lazy(() =>
  loadAdminResetPassword().then((m) => ({ default: m.AdminResetPassword }))
);
const AdminDashboard = lazy(() =>
  loadAdminDashboard().then((m) => ({ default: m.AdminDashboard }))
);
const AdminProducts = lazy(() =>
  loadAdminProducts().then((m) => ({ default: m.AdminProducts }))
);
const AdminProductForm = lazy(() =>
  loadAdminProductForm().then((m) => ({ default: m.AdminProductForm }))
);
const AdminCategories = lazy(() =>
  loadAdminCategories().then((m) => ({ default: m.AdminCategories }))
);
const AdminSettings = lazy(() =>
  loadAdminSettings().then((m) => ({ default: m.AdminSettings }))
);

const RouteFallback: React.FC = () => (
  <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6" aria-busy="true">
    <div className="h-8 w-56 rounded-xl bg-[#EAF5EE]/80 motion-safe:animate-pulse" />
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="aspect-[4/5] rounded-2xl bg-[#F2F6F3] motion-safe:animate-pulse" />
      ))}
    </div>
  </div>
);

const AdminRouteFallback: React.FC = () => (
  <div className="min-h-dvh flex items-center justify-center bg-[#F7FAF8] p-6" aria-busy="true">
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="w-10 h-10 rounded-xl bg-[#EAF5EE] border border-[#C6E5D2] motion-safe:animate-pulse" />
      <p className="text-xs font-semibold text-[#5C6B62]">Loading Admin Workspace…</p>
    </div>
  </div>
);

const PasswordRecoveryWatcher: React.FC = () => {
  const { isPasswordRecovery, ensureAuthInitialized } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      void ensureAuthInitialized();
    }
  }, [pathname, ensureAuthInitialized]);

  useEffect(() => {
    if (isPasswordRecovery && pathname !== '/admin/reset-password') {
      navigate('/admin/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, pathname, navigate]);

  return null;
};

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <StoreDataProvider>
          <CartProvider>
            <BrowserRouter>
              <PasswordRecoveryWatcher />
              <Routes>
                {/* Public Admin Auth Routes */}
                <Route
                  path="/admin/login"
                  element={
                    <Suspense fallback={<AdminRouteFallback />}>
                      <AdminLogin />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/reset-password"
                  element={
                    <Suspense fallback={<AdminRouteFallback />}>
                      <AdminResetPassword />
                    </Suspense>
                  }
                />

                {/* Protected Admin Routes — Guarded by Auth & app_metadata role */}
                <Route
                  element={
                    <Suspense fallback={<AdminRouteFallback />}>
                      <AdminGuard />
                    </Suspense>
                  }
                >
                  <Route
                    element={
                      <Suspense fallback={<AdminRouteFallback />}>
                        <AdminLayout />
                      </Suspense>
                    }
                  >
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/products" element={<AdminProducts />} />
                    <Route path="/admin/products/new" element={<AdminProductForm />} />
                    <Route path="/admin/products/:id/edit" element={<AdminProductForm />} />
                    <Route path="/admin/categories" element={<AdminCategories />} />
                    <Route path="/admin/settings" element={<AdminSettings />} />
                  </Route>
                </Route>

                {/* Customer Storefront Routes */}
                <Route element={<StoreLayout />}>
                  <Route index element={<HomePage />} />
                  <Route
                    path="/shop"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <CataloguePage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/categories"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <CategoriesPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/product/:slug"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <ProductDetailsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/cart"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <CartPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/about"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <AboutPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/contact"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <ContactPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <Suspense fallback={<RouteFallback />}>
                        <NotFoundPage />
                      </Suspense>
                    }
                  />
                </Route>
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </StoreDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

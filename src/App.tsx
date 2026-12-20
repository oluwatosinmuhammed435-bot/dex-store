import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StoreDataProvider } from './context/StoreDataContext';
import { ToastProvider } from './context/ToastContext';
import { AdminGuard } from './components/AdminGuard';
import { AdminLayout } from './layouts/AdminLayout';
import { StoreLayout } from './layouts/StoreLayout';
import { RouteLoadingState, RouteErrorBoundary } from './components/ui';
import { PageTransition } from './components/ui/PageTransition';
import { shellTransition } from './design-system/motion';

// Storefront pages — lazy-loaded for route-based code splitting
const HomePage = React.lazy(() =>
  import('./pages/HomePage').then((mod) => ({ default: mod.HomePage }))
);
const CataloguePage = React.lazy(() =>
  import('./pages/CataloguePage').then((mod) => ({ default: mod.CataloguePage }))
);
const ProductDetailsPage = React.lazy(() =>
  import('./pages/ProductDetailsPage').then((mod) => ({ default: mod.ProductDetailsPage }))
);
const CategoriesPage = React.lazy(() =>
  import('./pages/CategoriesPage').then((mod) => ({ default: mod.CategoriesPage }))
);
const CartPage = React.lazy(() =>
  import('./pages/CartPage').then((mod) => ({ default: mod.CartPage }))
);
const AboutPage = React.lazy(() =>
  import('./pages/AboutPage').then((mod) => ({ default: mod.AboutPage }))
);
const ContactPage = React.lazy(() =>
  import('./pages/ContactPage').then((mod) => ({ default: mod.ContactPage }))
);
const NotFoundPage = React.lazy(() =>
  import('./pages/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage }))
);

// Admin pages — lazy-loaded (only loaded when admin routes are accessed)
const AdminLogin = React.lazy(() =>
  import('./pages/admin/Login').then((mod) => ({ default: mod.AdminLogin }))
);
const AdminResetPassword = React.lazy(() =>
  import('./pages/admin/ResetPassword').then((mod) => ({ default: mod.AdminResetPassword }))
);
const AdminDashboard = React.lazy(() =>
  import('./pages/admin/Dashboard').then((mod) => ({ default: mod.AdminDashboard }))
);
const AdminProducts = React.lazy(() =>
  import('./pages/admin/Products').then((mod) => ({ default: mod.AdminProducts }))
);
const AdminProductForm = React.lazy(() =>
  import('./pages/admin/ProductForm').then((mod) => ({ default: mod.AdminProductForm }))
);
const AdminCategories = React.lazy(() =>
  import('./pages/admin/Categories').then((mod) => ({ default: mod.AdminCategories }))
);
const AdminSettings = React.lazy(() =>
  import('./pages/admin/Settings').then((mod) => ({ default: mod.AdminSettings }))
);

const PasswordRecoveryWatcher: React.FC = () => {
  const { isPasswordRecovery } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPasswordRecovery && pathname !== '/admin/reset-password') {
      navigate('/admin/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, pathname, navigate]);

  return null;
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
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
                      <RouteErrorBoundary>
                        <Suspense fallback={<RouteLoadingState />}>
                          <AdminLogin />
                        </Suspense>
                      </RouteErrorBoundary>
                    }
                  />
                  <Route
                    path="/admin/reset-password"
                    element={
                      <RouteErrorBoundary>
                        <Suspense fallback={<RouteLoadingState />}>
                          <AdminResetPassword />
                        </Suspense>
                      </RouteErrorBoundary>
                    }
                  />

                  {/* Protected Admin Routes — Guarded by Auth & app_metadata role */}
                  <Route element={<AdminGuard />}>
                    <Route element={<AdminLayout />}>
                      <Route
                        path="/admin"
                        element={
                          <RouteErrorBoundary>
                            <Suspense fallback={<RouteLoadingState />}>
                              <AdminDashboard />
                            </Suspense>
                          </RouteErrorBoundary>
                        }
                      />
                      <Route
                        path="/admin/products"
                        element={
                          <RouteErrorBoundary>
                            <Suspense fallback={<RouteLoadingState />}>
                              <AdminProducts />
                            </Suspense>
                          </RouteErrorBoundary>
                        }
                      />
                      <Route
                        path="/admin/products/new"
                        element={
                          <RouteErrorBoundary>
                            <Suspense fallback={<RouteLoadingState />}>
                              <AdminProductForm />
                            </Suspense>
                          </RouteErrorBoundary>
                        }
                      />
                      <Route
                        path="/admin/products/:id/edit"
                        element={
                          <RouteErrorBoundary>
                            <Suspense fallback={<RouteLoadingState />}>
                              <AdminProductForm />
                            </Suspense>
                          </RouteErrorBoundary>
                        }
                      />
                      <Route
                        path="/admin/categories"
                        element={
                          <RouteErrorBoundary>
                            <Suspense fallback={<RouteLoadingState />}>
                              <AdminCategories />
                            </Suspense>
                          </RouteErrorBoundary>
                        }
                      />
                      <Route
                        path="/admin/settings"
                        element={
                          <RouteErrorBoundary>
                            <Suspense fallback={<RouteLoadingState />}>
                              <AdminSettings />
                            </Suspense>
                          </RouteErrorBoundary>
                        }
                      />
                    </Route>
                  </Route>

                  {/* Customer Storefront Routes */}
                  <Route element={<StoreLayout />}>
                    <Route
                      index
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <HomePage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="/shop"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <CataloguePage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="/categories"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <CategoriesPage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="/product/:slug"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <ProductDetailsPage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="/cart"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <CartPage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="/about"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <AboutPage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="/contact"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <ContactPage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                    <Route
                      path="*"
                      element={
                        <RouteErrorBoundary>
                          <Suspense fallback={<RouteLoadingState />}>
                            <NotFoundPage />
                          </Suspense>
                        </RouteErrorBoundary>
                      }
                    />
                  </Route>
                </Routes>
              </BrowserRouter>
            </CartProvider>
          </StoreDataProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

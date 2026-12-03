import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StoreDataProvider } from './context/StoreDataContext';
import { ToastProvider } from './context/ToastContext';
import { AdminGuard } from './components/AdminGuard';
import { AdminLayout } from './layouts/AdminLayout';
import { StoreLayout } from './layouts/StoreLayout';

// Storefront pages
import { HomePage } from './pages/HomePage';
import { CataloguePage } from './pages/CataloguePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CartPage } from './pages/CartPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Admin pages
import { AdminLogin } from './pages/admin/Login';
import { AdminResetPassword } from './pages/admin/ResetPassword';
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminProducts } from './pages/admin/Products';
import { AdminProductForm } from './pages/admin/ProductForm';
import { AdminCategories } from './pages/admin/Categories';
import { AdminSettings } from './pages/admin/Settings';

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
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/admin/reset-password" element={<AdminResetPassword />} />

                  {/* Protected Admin Routes — Guarded by Auth & app_metadata role */}
                  <Route element={<AdminGuard />}>
                    <Route element={<AdminLayout />}>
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
                    <Route path="/shop" element={<CataloguePage />} />
                    <Route path="/categories" element={<CategoriesPage />} />
                    <Route path="/product/:slug" element={<ProductDetailsPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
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

import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { useCartDrawer } from '../context/CartContext';
import { scheduleIdleStorefrontPrefetch } from '../utils/routePrefetch';

const CartDrawer = lazy(() =>
  import('../components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);

export const StoreLayout: React.FC = () => {
  const { pathname } = useLocation();
  const { isCartDrawerOpen } = useCartDrawer();
  const prevPathnameRef = useRef(pathname);
  const [hasMountedCartDrawer, setHasMountedCartDrawer] = useState(false);
  const hasNavigated = prevPathnameRef.current !== pathname;

  useEffect(() => {
    if (isCartDrawerOpen) {
      setHasMountedCartDrawer(true);
    }
  }, [isCartDrawerOpen]);

  // Scroll to top only on actual route (pathname) change, never on initial mount or search/filter param updates
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, [pathname]);

  // Idle-prefetch common next storefront chunks after initial interactivity settles
  useEffect(() => {
    return scheduleIdleStorefrontPrefetch(pathname);
  }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FFFFFF] text-[#17231C]">
      <Navbar />
      {hasMountedCartDrawer && (
        <Suspense fallback={null}>
          <CartDrawer />
        </Suspense>
      )}
      <main className="flex-1 min-h-[calc(100dvh-4rem)]">
        <div
          key={hasNavigated ? pathname : 'initial'}
          className={hasNavigated ? 'dex-route-enter' : undefined}
        >
          <Outlet />
        </div>
      </main>
      {/* Safe bottom clearance above fixed MobileBottomNav on mobile */}
      <div className="pb-[72px] md:pb-0 bg-[#0E3021]">
        <Footer />
      </div>
      <MobileBottomNav />
    </div>
  );
};

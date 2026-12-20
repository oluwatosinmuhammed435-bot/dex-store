import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CartDrawer } from '../components/CartDrawer';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { PageTransition } from '../components/ui/PageTransition';

export const StoreLayout: React.FC = () => {
  const { pathname } = useLocation();

  // Scroll to top only on route (pathname) change, not on search/filter param updates
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--dex-white)] text-[var(--dex-text-primary)]">
      <Navbar />
      <CartDrawer />
      <main className="flex-1 pt-16 sm:pt-20 lg:pt-20">
        <PageTransition location={location} variant="shell">
          <Outlet />
        </PageTransition>
      </main>
      {/* Safe bottom clearance above fixed MobileBottomNav on mobile */}
      <div className="pb-[72px] md:pb-0 bg-[var(--dex-deep)]">
        <Footer />
      </div>
      <MobileBottomNav />
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, MessageCircle, Search, ShoppingCart, X } from 'lucide-react';
import { buildWhatsAppGeneralUrl, formatNaira } from '../utils/catalogue';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { dexRadius, dexTransition, dexZIndex } from '../design-system/tokens';
import { dexText } from '../design-system/typography';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const { totalItems, subtotalNgn, openCartDrawer } = useCart();
  const { storeConfig } = useStoreData();
  const whatsappContactUrl = buildWhatsAppGeneralUrl(
    `Hello ${storeConfig.brandName}, I have an enquiry regarding your product catalogue.`,
    storeConfig.whatsappNumber
  );

  useEffect(() => {
    if (!searchOpen && !mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [searchOpen, mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Categories', to: '/categories' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[${dexZIndex.sticky}] bg-[var(--dex-white)]/90 backdrop-blur-md border-b border-[var(--dex-border)] shadow-xs`}
    >
      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 lg:h-20 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => {
            setMobileMenuOpen(false);
            setSearchOpen(false);
          }}
          className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 dex-press rounded-[${dexRadius.md}] py-1`}
        >
          <span className={`w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-[${dexRadius.md}] bg-[var(--dex-brand)] text-[var(--dex-white)] font-display font-bold text-sm sm:text-base inline-flex items-center justify-center shadow-xs`}>
            D
          </span>
          <span className={dexText.brand}>
            {storeConfig.brandName}
          </span>
        </Link>

        {/* Zone 2: Desktop Navigation with Shared Indicator */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-2 ${dexTransition.fast} whitespace-nowrap shrink-0 ${isActive
                  ? 'text-[var(--dex-forest)] font-semibold'
                  : `text-[var(--dex-text-secondary)] hover:text-[var(--dex-text-primary)]`
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--dex-brand)] rounded-full origin-[left_center]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Upper-Right Search, Cart Trigger & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-label={searchOpen ? 'Close product search' : 'Open product search'}
            aria-expanded={searchOpen}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-[${dexRadius.lg}] transition-colors dex-press ${searchOpen
              ? `bg-[var(--dex-pale)] text-[var(--dex-brand)]`
              : `text-[var(--dex-text-primary)] hover:text-[var(--dex-brand)] hover:bg-[var(--dex-offwhite)]`
            }`}
          >
            {searchOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Search className="w-4 h-4" aria-hidden="true" />}
          </button>

          {/* Upper-Right Cart Action Button */}
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Open shopping cart (${totalItems} items)`}
            data-testid="navbar-cart-button"
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] shadow-xs whitespace-nowrap shrink-0 min-h-[40px] dex-press"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Cart</span>
            <motion.span
              key={totalItems}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 24 }}
              data-testid="navbar-cart-count"
              className="px-1.5 py-0.5 text-[11px] font-bold bg-[#D9F0E2] text-[#0E3021] rounded-md font-mono-num"
            >
              {totalItems}
            </motion.span>
            {totalItems > 0 && (
              <span className="hidden lg:inline text-[11px] text-[#EAF5EE] font-mono-num border-l border-[#279B62]/60 pl-2">
                {formatNaira(subtotalNgn)}
              </span>
            )}
          </button>

          {/* Mobile Secondary Drawer Toggle (for About / Contact / Order Desk) */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[${dexRadius.lg}] transition-colors dex-press ${mobileMenuOpen
              ? `bg-[var(--dex-pale)] text-[var(--dex-brand)]`
              : `text-[var(--dex-text-primary)] hover:bg-[var(--dex-offwhite)]`
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`overflow-hidden border-t border-[var(--dex-border)] bg-[var(--dex-offwhite)]`}
          >
            <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 py-3">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5">
                <label htmlFor="navbar-search-input" className="sr-only">
                  Search products by name or reference
                </label>
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[var(--dex-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="navbar-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clothing, shoes, bags, accessories or SKU…"
                    autoFocus
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] text-[var(--dex-text-primary)] placeholder:text-[var(--dex-text-muted)] focus:outline-none focus:border-[var(--dex-brand)] min-h-[44px]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  Search
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Secondary Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`md:hidden overflow-hidden border-t border-[var(--dex-border)] bg-[var(--dex-white)]`}
          >
            <div className="px-4 pt-3 pb-5 space-y-3">
              <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `px-3.5 py-2.5 rounded-[${dexRadius.lg}] text-sm font-medium transition-colors min-h-[44px] flex items-center ${isActive
                        ? `bg-[var(--dex-pale)] text-[var(--dex-forest)] font-semibold`
                        : `text-[var(--dex-text-primary)] hover:bg-[var(--dex-offwhite)]`
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <a
                href={whatsappContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[${dexRadius.lg}] bg-[var(--dex-pale)] border border-[var(--dex-sage)] text-[var(--dex-forest)] text-xs font-semibold min-h-[44px] dex-press`}
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat with Order Desk</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

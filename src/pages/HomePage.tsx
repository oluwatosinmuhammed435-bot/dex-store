import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  PackageOpen,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { HERO_SHOWCASE_IMAGE, PROMOTIONAL_BANNER, type Product } from '../data/storeData';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { ProductCarouselRail } from '../components/ProductCarouselRail';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { Button, EmptyState, ProductCardSkeleton, Skeleton } from '../components/ui';
import { SectionHeader, Shell, Price, AvailabilityBadge } from '../components/ui';
import { dexRadius } from '../design-system/tokens';
import { buildWhatsAppGeneralUrl } from '../utils/catalogue';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const HomePage: React.FC = () => {
  const { openCartDrawer, totalItems } = useCart();
  const {
    products,
    categories,
    storeConfig,
    isLoading,
    error: storeError,
    hasLiveProducts,
    refreshStoreData,
  } = useStoreData();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useDocumentTitle('', storeConfig.brandName);

  const featuredProducts = products.filter((p) => p.featured);
  const recentlyAddedProducts = [...products].sort(
    (a, b) => b.createdAtOrder - a.createdAtOrder
  );

  // Build up to 2 dynamic department rails from active categories that contain products
  const dynamicCategoryRails = categories
    .map((cat) => ({
      category: cat,
      items: recentlyAddedProducts.filter((p) => p.categorySlug === cat.slug),
    }))
    .filter((entry) => entry.items.length > 0)
    .slice(0, 2);

  const generalWhatsAppUrl = buildWhatsAppGeneralUrl(
    `Hello ${storeConfig.brandName}, I have an enquiry regarding your product catalogue.`,
    storeConfig.whatsappNumber
  );

  const trustPillars = [
    {
      index: '01. Quality Materials',
      description:
        'Each garment, pair of shoes, bag, and accessory is selected for dependable stitching, clean finish, and everyday durability.',
    },
    {
      index: '02. Clear Sizing & Details',
      description:
        'Detailed measurements, material notes, and clear product photography help you confirm fit and style before ordering.',
    },
    {
      index: '03. Instant Cart & WhatsApp',
      description:
        'Build an itemized cart in seconds and dispatch a structured order sheet directly to our WhatsApp desk with one tap.',
    },
    {
      index: '04. Dedicated Order Desk',
      description:
        'Responsive communication via WhatsApp for live size checks, stock confirmation, and dispatch updates.',
    },
  ];

  return (
    <Shell maxWidth="xl">
      {/* Quick View Modal / Adaptive Bottom Sheet */}
      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF8F2] via-[#F7FAF8] to-[#FFFFFF] border-b border-[#E2EAE5]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dex-hero-grid [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_78%)]"
        />

        <div className="relative max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-12 items-start">
            {/* Editorial Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-5 sm:space-y-6 pt-4 sm:pt-0"
            >
              <div className="space-y-3.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--dex-radius-full)] bg-[var(--dex-white)] border border-[var(--dex-sage)] text-[var(--dex-brand)] text-[11px] sm:text-xs font-semibold shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#279B62]" aria-hidden="true" />
                  <span>Clothing · Shoes · Bags &amp; Accessories</span>
                </span>

                <h1 className="dex-display-hero font-extrabold text-[var(--dex-text-primary)] max-w-[18ch]">
                  Curated Clothing, Shoes, Bags &amp; Everyday Style.
                </h1>

                <p className="text-sm sm:text-base text-[var(--dex-text-secondary)] leading-relaxed max-w-[52ch]">
                  Explore tailored apparel, quality footwear, structured bags, and everyday accessories in one streamlined storefront. Check sizing details, build your cart, and order directly on WhatsApp.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:px-6 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-forest)] shadow-xs whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <span>Shop Catalogue</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={openCartDrawer}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-5 text-xs sm:text-sm font-semibold text-[var(--dex-forest)] bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] hover:border-[var(--dex-border-strong)] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0 text-[var(--dex-brand)]" aria-hidden="true" />
                  <span>Open Cart ({totalItems})</span>
                </button>
              </div>

              {/* Department Quick Links — rendered only when live categories exist */}
              {categories.length > 0 && (
                <div className="pt-3 border-t border-[var(--dex-border)] space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dex-text-secondary)] block">
                    Browse Departments
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--dex-radius-full)] bg-[var(--dex-white)] border border-[var(--dex-border)] hover:border-[var(--dex-border-strong)] hover:bg-[var(--dex-pale)] text-xs font-semibold text-[var(--dex-forest)] transition-colors dex-press min-h-[36px]"
                      >
                        <span>{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Visual Showcase Column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="rounded-[${dexRadius.xl}] overflow-hidden border border-[var(--dex-border-strong)] bg-[var(--dex-deep)] dex-surface-elevated">
                <ProductImage
                  src={HERO_SHOWCASE_IMAGE}
                  alt="DEX STORES curated clothing, leather sneakers, structured bag, and fashion accessories on travertine display"
                  aspectClassName="aspect-[4/5] sm:aspect-[5/6] lg:aspect-[5/7]"
                  priority
                />

                {/* Grounded Architectural Status Bar */}
                <div className="bg-[var(--dex-deep)] border-t border-[var(--dex-brand)]/50 px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-7 h-7 rounded-[${dexRadius.md}] bg-[var(--dex-brand)] text-[var(--dex-mint)] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--dex-white)] leading-snug">
                        {hasLiveProducts ? 'Live Store Inventory Active' : 'Direct WhatsApp Order Desk'}
                      </p>
                      <p className="text-[11px] text-[var(--dex-sage)] leading-snug">
                        {hasLiveProducts
                          ? `${products.length} published ${products.length === 1 ? 'item' : 'items'} · Instant cart checkout`
                          : 'Verified sourcing · Fast WhatsApp response'}
                      </p>
                    </div>
                  </div>

                  <a
                    href={generalWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[${dexRadius.md}] bg-[var(--dex-mint)] hover:bg-[var(--dex-pale)] text-[var(--dex-deep)] text-[11px] font-bold whitespace-nowrap shrink-0 min-h-[34px] dex-press"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Order Desk</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. STOREFRONT CATALOGUE RAILS & PRODUCT FEED */}
      <section className="py-8 sm:py-12 bg-[#F7FAF8] border-b border-[#E2EAE5]">
        <Shell maxWidth="xl">
          {isLoading && products.length === 0 ? (
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-7 w-52" />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            </div>
          ) : storeError && products.length === 0 ? (
            <EmptyState
              variant="error"
              icon={<AlertCircle className="w-6 h-6" aria-hidden="true" />}
              eyebrow="Connection Issue"
              title="Unable to load store inventory"
              description="We couldn't reach the live catalogue right now. Try refreshing, or message our WhatsApp Order Desk directly."
              primaryAction={
                <Button
                  variant="primary"
                  onClick={refreshStoreData}
                  leftIcon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
                  className="w-full sm:w-auto"
                >
                  Try Again
                </Button>
              }
              secondaryAction={
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#123D2A] bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl hover:bg-[#EAF5EE] hover:border-[#B8DCC5] min-h-[44px] w-full sm:w-auto dex-press"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#176B45]" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              }
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<PackageOpen className="w-6 h-6" aria-hidden="true" />}
              eyebrow="Live Storefront"
              title="Fresh Inventory Coming Soon"
              description="Our live fashion catalogue is currently being stocked. Looking for a specific outfit, pair of shoes, bag, or accessory today? Message our WhatsApp Order Desk for availability and pricing."
              primaryAction={
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] min-h-[44px] w-full sm:w-auto dex-press shadow-xs"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Message Order Desk on WhatsApp</span>
                </a>
              }
              secondaryAction={
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#123D2A] bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl hover:bg-[#EAF5EE] hover:border-[#B8DCC5] min-h-[44px] w-full sm:w-auto dex-press"
                >
                  <span>Send an Enquiry</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              }
            />
          ) : (
            <>
              {/* Rail 1: Featured / Highlighted Picks */}
              <ProductCarouselRail
                title="Featured Products"
                subtitle="Swipe left or right to preview products and add to cart"
                products={featuredProducts.length > 0 ? featuredProducts : products}
                viewAllLink="/shop"
                viewAllLabel="See All"
                accentTone="forest"
                onQuickView={setQuickViewProduct}
              />

              {/* Dynamic Department Rails synced with active categories */}
              {dynamicCategoryRails.map(({ category, items }, index) => (
                <ProductCarouselRail
                  key={category.id || category.slug}
                  title={category.name}
                  subtitle={`Explore curated ${category.name.toLowerCase()} listings`}
                  products={items}
                  viewAllLink={`/shop?category=${encodeURIComponent(category.slug)}`}
                  viewAllLabel="Explore"
                  accentTone={index % 2 === 0 ? 'mint' : 'fresh'}
                  onQuickView={setQuickViewProduct}
                />
              ))}

              {/* Compact Storefront Feed Grid */}
              <div className="pt-3 space-y-4">
                <SectionHeader
                  eyebrow="Complete Feed"
                  title="All Available Products"
                  ctaLabel="Filter &amp; Sort"
                  ctaTo="/shop"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                  {recentlyAddedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={setQuickViewProduct}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </Shell>
      </section>

      {/* 3. CATEGORY DIRECTORY SECTION — shown when loading or categories exist */}
      {(isLoading || categories.length > 0) && (
        <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-[#E2EAE5]">
          <Shell maxWidth="xl">
            <div className="space-y-7">
              <SectionHeader
                eyebrow="Store Departments"
                title="Shop by Category"
                ctaLabel="View Department Directory"
                ctaTo="/categories"
              />

              {isLoading && categories.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FFFFFF] border border-[#E2EAE5] rounded-2xl overflow-hidden p-5 space-y-4"
                    >
                      <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                  {categories.map((category) => {
                    const count = products.filter((p) => p.categorySlug === category.slug).length;
                    return (
                      <CategoryCard
                        key={category.id}
                        category={category}
                        productCount={count}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </Shell>
        </section>
      )}

      {/* 4. PROMOTIONAL WHATSAPP BANNER */}
      <section className="py-10 sm:py-16 bg-[var(--dex-surface-muted)] border-b border-[var(--dex-border)]">
        <Shell maxWidth="xl">
          <div className="bg-[var(--dex-forest)] text-[var(--dex-white)] rounded-[${dexRadius.xl}] p-6 sm:p-10 lg:p-12 border border-[var(--dex-deep)] shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--dex-sage)]">
                  {PROMOTIONAL_BANNER.eyebrow}
                </p>
                <h2 className="text-xl sm:text-3xl font-bold text-[var(--dex-white)] tracking-tight leading-snug">
                  {PROMOTIONAL_BANNER.headline}
                </h2>
                <p className="text-xs sm:text-base text-[var(--dex-pale)]/90 leading-relaxed max-w-2xl">
                  {PROMOTIONAL_BANNER.description}
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                <Link
                  to={PROMOTIONAL_BANNER.primaryCtaLink}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[var(--dex-deep)] bg-[var(--dex-mint)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <span>{PROMOTIONAL_BANNER.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[var(--dex-pale)] bg-[var(--dex-deep)] border border-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-brand)] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Chat with Order Desk</span>
                </a>
              </div>
            </div>
          </div>
        </Shell>
      </section>

      {/* 5. TRUST & OPERATING PILLARS */}
      <section className="py-12 sm:py-16 bg-[var(--dex-white)]">
        <Shell maxWidth="xl">
          <div className="space-y-7">
            <div className="max-w-2xl space-y-1">
              <p className="text-xs font-semibold text-[var(--dex-brand)] uppercase tracking-wider">
                How {storeConfig.brandName} Operates
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--dex-text-primary)] tracking-tight">
                Effortless Style Selection &amp; Ordering
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2">
              {trustPillars.map((pillar) => (
                <div
                  key={pillar.index}
                  className="p-5 rounded-[${dexRadius.lg}] bg-[var(--dex-offwhite)] border border-[var(--dex-border)] space-y-2"
                >
                  <h3 className="text-sm sm:text-base font-bold text-[var(--dex-forest)]">
                    {pillar.index}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--dex-text-secondary)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Shell>
      </section>
    </Shell>
  );
};

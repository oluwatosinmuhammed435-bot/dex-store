import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import {
  HERO_SHOWCASE_IMAGE,
  HERO_SHOWCASE_SIZES,
  HERO_SHOWCASE_SRCSET,
  PROMOTIONAL_BANNER,
  type Product,
} from '../data/storeData';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { ProductCarouselRail } from '../components/ProductCarouselRail';
import { Button, EmptyState, ProductCardSkeleton, Skeleton } from '../components/ui';
import { buildWhatsAppGeneralUrl } from '../utils/catalogue';
import { prefetchRoute } from '../utils/routePrefetch';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const INITIAL_HOME_GRID_LIMIT = 12;

const ProductQuickViewModal = lazy(() =>
  import('../components/ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal }))
);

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
  const [showAllGridProducts, setShowAllGridProducts] = useState(false);
  const [showBelowFoldSections, setShowBelowFoldSections] = useState(false);

  // Paint Hero + Featured Rail first, then mount below-the-fold sections in a separate frame
  useEffect(() => {
    if (products.length === 0) {
      setShowBelowFoldSections(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowBelowFoldSections(true);
    }, 40);
    return () => window.clearTimeout(timer);
  }, [products.length > 0]);

  useDocumentTitle('', storeConfig.brandName);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 8),
    [products]
  );

  const recentlyAddedProducts = useMemo(
    () => [...products].sort((a, b) => b.createdAtOrder - a.createdAtOrder),
    [products]
  );

  const productCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categorySlug, (counts.get(p.categorySlug) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  // Build up to 2 dynamic department rails from active categories that contain products
  const dynamicCategoryRails = useMemo(
    () =>
      categories
        .map((cat) => ({
          category: cat,
          items: recentlyAddedProducts.filter((p) => p.categorySlug === cat.slug).slice(0, 8),
        }))
        .filter((entry) => entry.items.length > 0)
        .slice(0, 2),
    [categories, recentlyAddedProducts]
  );

  const visibleGridProducts = useMemo(
    () =>
      showAllGridProducts
        ? recentlyAddedProducts
        : recentlyAddedProducts.slice(0, INITIAL_HOME_GRID_LIMIT),
    [recentlyAddedProducts, showAllGridProducts]
  );

  const generalWhatsAppUrl = useMemo(
    () =>
      buildWhatsAppGeneralUrl(
        `Hello ${storeConfig.brandName}, I have an enquiry regarding your product catalogue.`,
        storeConfig.whatsappNumber
      ),
    [storeConfig.brandName, storeConfig.whatsappNumber]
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
    <div>
      {/* Quick View Modal / Adaptive Bottom Sheet (lazy loaded on first open) */}
      {quickViewProduct && (
        <Suspense fallback={null}>
          <ProductQuickViewModal
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
          />
        </Suspense>
      )}

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF8F2] via-[#F7FAF8] to-[#FFFFFF] border-b border-[#E2EAE5]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dex-hero-grid opacity-70"
        />

        <div className="relative max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-12 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="space-y-3.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#C6E5D2] text-[#176B45] text-[11px] sm:text-xs font-semibold shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#279B62]" aria-hidden="true" />
                  <span>Clothing · Shoes · Bags &amp; Accessories</span>
                </span>

                <h1 className="dex-display-hero font-extrabold text-[#17231C] max-w-[18ch]">
                  Curated Clothing, Shoes, Bags &amp; Everyday Style.
                </h1>

                <p className="text-sm sm:text-base text-[#5C6B62] leading-relaxed max-w-[52ch]">
                  Explore tailored apparel, quality footwear, structured bags, and everyday accessories in one streamlined storefront. Check sizing details, build your cart, and order directly on WhatsApp.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/shop"
                  onMouseEnter={() => prefetchRoute('/shop')}
                  onFocus={() => prefetchRoute('/shop')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:px-6 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] shadow-xs whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <span>Shop Catalogue</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={openCartDrawer}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-5 text-xs sm:text-sm font-semibold text-[#123D2A] bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl hover:bg-[#EAF5EE] hover:border-[#B8DCC5] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0 text-[#176B45]" aria-hidden="true" />
                  <span>Open Cart ({totalItems})</span>
                </button>
              </div>

              {/* Department Quick Links — fixed-height single rail on mobile prevents CLS while loading */}
              {(isLoading || categories.length > 0) && (
                <div className="pt-3 border-t border-[#E2EAE5] space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6B62] block">
                    Browse Departments
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-h-[38px]">
                    {categories.length > 0
                      ? categories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/shop?category=${cat.slug}`}
                            onMouseEnter={() => prefetchRoute('/shop')}
                            onFocus={() => prefetchRoute('/shop')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#E2EAE5] hover:border-[#B8DCC5] hover:bg-[#EAF5EE] text-xs font-semibold text-[#123D2A] transition-colors dex-press min-h-[36px] whitespace-nowrap shrink-0"
                          >
                            <span>{cat.name}</span>
                          </Link>
                        ))
                      : Array.from({ length: 4 }).map((_, idx) => (
                          <Skeleton key={idx} className="h-[36px] w-24 rounded-full shrink-0" />
                        ))}
                  </div>
                </div>
              )}
            </div>

            {/* Visual Showcase Column */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#C6E5D2] bg-[#0E3021] dex-surface-elevated">
                <ProductImage
                  src={HERO_SHOWCASE_IMAGE}
                  srcSet={HERO_SHOWCASE_SRCSET}
                  sizes={HERO_SHOWCASE_SIZES}
                  width={1120}
                  height={751}
                  decoding="async"
                  alt="DEX STORES curated clothing, leather sneakers, structured bag, and fashion accessories on travertine display"
                  aspectClassName="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[5/4]"
                  priority
                />

                {/* Grounded Architectural Status Bar */}
                <div className="bg-[#0E3021] border-t border-[#176B45]/50 px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-7 h-7 rounded-lg bg-[#176B45] text-[#D9F0E2] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#FFFFFF] leading-snug">
                        {hasLiveProducts ? 'Live Store Inventory Active' : 'Direct WhatsApp Order Desk'}
                      </p>
                      <p className="text-[11px] text-[#B8DCC5] leading-snug">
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D9F0E2] hover:bg-[#EAF5EE] text-[#0E3021] text-[11px] font-bold whitespace-nowrap shrink-0 min-h-[34px] dex-press"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Order Desk</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STOREFRONT CATALOGUE RAILS & PRODUCT FEED */}
      <section className="py-8 sm:py-12 bg-[#F7FAF8] border-b border-[#E2EAE5]">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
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
                products={featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8)}
                viewAllLink="/shop"
                viewAllLabel="See All"
                accentTone="forest"
                onQuickView={setQuickViewProduct}
              />

              {/* Dynamic Department Rails synced with active categories */}
              {showBelowFoldSections && (
                <>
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
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#176B45] uppercase tracking-wider">
                          Complete Feed
                        </p>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#17231C] tracking-tight mt-0.5">
                          All Available Products
                        </h2>
                      </div>
                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#176B45] hover:text-[#123D2A] whitespace-nowrap shrink-0 py-1"
                      >
                        <span>Filter &amp; Sort</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {visibleGridProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onQuickView={setQuickViewProduct}
                        />
                      ))}
                    </div>

                    {!showAllGridProducts && recentlyAddedProducts.length > INITIAL_HOME_GRID_LIMIT && (
                      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setShowAllGridProducts(true)}
                        >
                          Show All {recentlyAddedProducts.length} Products
                        </Button>
                        <Link
                          to="/shop"
                          onMouseEnter={() => prefetchRoute('/shop')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#176B45] hover:text-[#123D2A] min-h-[44px]"
                        >
                          <span>Browse with Filters</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>

      {/* 3. CATEGORY DIRECTORY SECTION — shown when loading or categories exist */}
      {(isLoading || (showBelowFoldSections && categories.length > 0)) && (
        <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-[#E2EAE5]">
          <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#176B45] uppercase tracking-wider">
                  Store Departments
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17231C] tracking-tight">
                  Shop by Category
                </h2>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#176B45] hover:text-[#123D2A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Department Directory</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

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
                {categories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    productCount={productCountByCategory.get(category.slug) ?? 0}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. PROMOTIONAL WHATSAPP BANNER */}
      <section className="py-10 sm:py-16 bg-[#F7FAF8] border-b border-[#E2EAE5]">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="bg-[#123D2A] text-[#FFFFFF] rounded-2xl p-6 sm:p-10 lg:p-12 border border-[#0E3021] shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B8DCC5]">
                  {PROMOTIONAL_BANNER.eyebrow}
                </p>
                <h2 className="text-xl sm:text-3xl font-bold text-[#FFFFFF] tracking-tight leading-snug">
                  {PROMOTIONAL_BANNER.headline}
                </h2>
                <p className="text-xs sm:text-base text-[#EAF5EE]/90 leading-relaxed max-w-2xl">
                  {PROMOTIONAL_BANNER.description}
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                <Link
                  to={PROMOTIONAL_BANNER.primaryCtaLink}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#0E3021] bg-[#D9F0E2] rounded-xl hover:bg-[#EAF5EE] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <span>{PROMOTIONAL_BANNER.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#EAF5EE] bg-[#0E3021] border border-[#176B45] rounded-xl hover:bg-[#176B45] whitespace-nowrap shrink-0 min-h-[44px] dex-press"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Chat with Order Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TRUST & OPERATING PILLARS */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 space-y-7">
          <div className="max-w-2xl space-y-1">
            <p className="text-xs font-semibold text-[#176B45] uppercase tracking-wider">
              How {storeConfig.brandName} Operates
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#17231C] tracking-tight">
              Effortless Style Selection &amp; Ordering
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2">
            {trustPillars.map((pillar) => (
              <div
                key={pillar.index}
                className="p-5 rounded-2xl bg-[#F7FAF8] border border-[#E2EAE5] space-y-2"
              >
                <h3 className="text-sm sm:text-base font-bold text-[#123D2A]">
                  {pillar.index}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C6B62] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

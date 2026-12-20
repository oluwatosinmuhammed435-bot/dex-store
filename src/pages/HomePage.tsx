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
import { PROMOTIONAL_BANNER, type Product } from '../data/storeData';
import heroBackground from '../assets/images/hero_fashion_showcase.jpg';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { ProductCarouselRail } from '../components/ProductCarouselRail';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { Button, EmptyState, ProductCardSkeleton, Skeleton } from '../components/ui';
import { SectionHeader, Shell, Price, AvailabilityBadge } from '../components/ui';
import { dexRadius } from '../design-system/tokens';
import { fadeInUp } from '../design-system/motion';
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
    <>
      {/* Quick View Modal / Adaptive Bottom Sheet */}
      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      {/* 1. HERO SECTION — full viewport width */}
      <motion.section
        {...fadeInUp}
        className="relative overflow-hidden border-b border-[var(--dex-border)]/60 min-h-[440px] sm:min-h-[500px] lg:min-h-[580px]"
      >
        {/* Hero image — full-bleed, high priority LCP (object-fit: cover preserves aspect ratio) */}
        <img
          src={heroBackground}
          alt="DEX STORES curated fashion photography"
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          width={1264}
          height={848}
          sizes="100vw"
          className="absolute inset-0 z-0 w-full h-full object-cover object-[50%_35%] sm:object-[50%_35%] lg:object-[50%_45%] dex-hero-media"
          aria-hidden="true"
        />
        {/* Subtle global tint for depth */}
        <div className="absolute inset-0 z-10 bg-[var(--dex-deep)]/20" />
        {/* Bottom fade keeps CTAs and status strip readable over the photograph */}
        <div
          className="absolute inset-x-0 bottom-0 z-10 h-[40%] bg-gradient-to-t from-[var(--dex-deep)]/85 via-[var(--dex-deep)]/35 to-transparent pointer-events-none"
        />

        {/* Editorial content positioned on top of the photograph */}
        <div className="relative z-20 mx-auto max-w-[1600px] px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-16 pb-6 sm:pb-10 lg:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8 sm:space-y-10 lg:space-y-12"
          >
            {/* Status strip — live inventory & WhatsApp order desk */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--dex-white)]/10 backdrop-blur-sm border border-[var(--dex-white)]/25 text-[var(--dex-white)] text-[10px] font-bold uppercase tracking-wider min-h-[34px]"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#279B62]" aria-hidden="true" />
                <span>
                  {hasLiveProducts ? 'Live Store Inventory Active' : 'Direct WhatsApp Order Desk'}
                </span>
              </div>
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--dex-brand)] hover:bg-[var(--dex-forest)] text-[var(--dex-white)] text-[10px] font-bold whitespace-nowrap shrink-0 min-h-[34px] dex-press"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Order Desk</span>
              </a>
            </div>

            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--dex-white)]/10 backdrop-blur-sm border border-[var(--dex-white)]/25 text-[#279B62] text-[10px] sm:text-xs font-semibold shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#279B62]" aria-hidden="true" />
              New Season · Clothing, Shoes, Bags &amp; Accessories
            </span>

            <h1 className="dex-display-hero font-extrabold text-[var(--dex-white)] max-w-[17ch]">
              Curated Clothing, Shoes, Bags &amp; Everyday Style.
            </h1>

            <p className="text-sm sm:text-base text-[var(--dex-white)]/90 leading-relaxed max-w-[56ch]">
              Tailored apparel, quality footwear, structured bags, and everyday accessories — with clear sizing, an instant cart, and direct ordering on WhatsApp.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-semibold text-[var(--dex-white)] bg-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-forest)] shadow-sm min-h-[48px] shrink-0 whitespace-nowrap dex-press"
              >
                <span>Shop Catalogue</span>
                <ArrowRight className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={openCartDrawer}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-semibold text-[var(--dex-white)] bg-[var(--dex-white)]/10 border border-[var(--dex-white)]/25 rounded-[${dexRadius.lg}] hover:bg-[var(--dex-white)]/20 shadow-sm min-h-[48px] shrink-0 whitespace-nowrap dex-press"
              >
                <ShoppingBag className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
                <span>Open Cart ({totalItems})</span>
              </button>
            </div>

            {/* Department Quick Links — rendered only when live categories exist */}
            {categories.length > 0 && (
              <div className="mt-6 space-y-3">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dex-mint)] block">
                  Browse Departments
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop?category=${cat.slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--dex-white)]/10 border border-[var(--dex-white)]/25 hover:bg-[var(--dex-white)]/20 hover:border-[var(--dex-white)]/35 text-[var(--dex-mint)] text-xs font-semibold transition-colors dex-press min-h-[36px]"
                    >
                      <span>{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </motion.section>

      <Shell maxWidth="xxl">
        {/* 2. STOREFRONT CATALOGUE RAILS & PRODUCT FEED */}
      <section className="py-10 sm:py-14 lg:py-16 bg-[var(--dex-offwhite)] border-b border-[var(--dex-border)]">
        {isLoading && products.length === 0 ? (
          <div className="space-y-6">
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

            {/* Storefront Feed Grid */}
            <div className="mt-8 sm:mt-10 space-y-6">
              <SectionHeader
                eyebrow="Complete Feed"
                title="All Available Products"
                ctaLabel="Filter &amp; Sort"
                ctaTo="/shop"
              />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
              >
                {recentlyAddedProducts.map((product) => (
                  <div key={product.id} className="min-w-0">
                    <ProductCard
                      product={product}
                      onQuickView={setQuickViewProduct}
                    />
                  </div>
                ))}
              </motion.div>
            </div>
          </>
        )}
      </section>

      {/* 3. CATEGORY DIRECTORY SECTION — shown when loading or categories exist */}
      {(isLoading || categories.length > 0) && (
        <section className="py-10 sm:py-14 lg:py-16 bg-[var(--dex-white)] border-b border-[var(--dex-border)]">
          <div className="space-y-8">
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
                    className="bg-[#FFFFFF] border border-[#E2EAE5] rounded-2xl overflow-hidden p-5 sm:p-6 space-y-4"
                  >
                    <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6"
              >
                {categories.map((category) => {
                  const count = products.filter((p) => p.categorySlug === category.slug).length;
                  return (
                    <div key={category.id} className="min-w-0">
                      <CategoryCard
                        key={category.id}
                        category={category}
                        productCount={count}
                      />
                    </div>
                  );
                })}
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* 4. PROMOTIONAL WHATSAPP BANNER */}
      <section className="py-10 sm:py-14 lg:py-16 bg-[var(--dex-surface-muted)] border-b border-[var(--dex-border)]">
        <div className="space-y-0">
          <div className="bg-[var(--dex-forest)] text-[var(--dex-white)] rounded-[${dexRadius.xl}] p-8 sm:p-12 lg:p-16 border border-[var(--dex-deep)] shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--dex-sage)]">
                  {PROMOTIONAL_BANNER.eyebrow}
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold text-[var(--dex-white)] tracking-tight leading-snug">
                  {PROMOTIONAL_BANNER.headline}
                </h2>
                <p className="text-sm sm:text-base text-[var(--dex-pale)]/90 leading-relaxed max-w-2xl">
                  {PROMOTIONAL_BANNER.description}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row gap-4 justify-end">
                <Link
                  to={PROMOTIONAL_BANNER.primaryCtaLink}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-semibold text-[var(--dex-deep)] bg-[var(--dex-mint)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] whitespace-nowrap shrink-0 min-h-[48px] dex-press"
                >
                  <span>{PROMOTIONAL_BANNER.primaryCtaLabel}</span>
                  <ArrowRight className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
                </Link>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-semibold text-[var(--dex-pale)] bg-[var(--dex-deep)] border border-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-brand)] whitespace-nowrap shrink-0 min-h-[48px] dex-press"
                >
                  <MessageCircle className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
                  <span>Chat with Order Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TRUST & OPERATING PILLARS */}
      <section className="py-10 sm:py-14 lg:py-16 bg-[var(--dex-white)]">
        <div className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[var(--dex-brand)] uppercase tracking-wider">
              How {storeConfig.brandName} Operates
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--dex-text-primary)] tracking-tight">
              Effortless Style Selection &amp; Ordering
            </h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2"
          >
            {trustPillars.map((pillar) => (
              <div
                key={pillar.index}
                className="p-6 sm:p-7 rounded-[${dexRadius.lg}] bg-[var(--dex-offwhite)] border border-[var(--dex-border)] shadow-xs dex-card-interactive space-y-3"
              >
                <h3 className="text-sm sm:text-base font-bold text-[var(--dex-forest)]">
                  {pillar.index}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--dex-text-secondary)] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
      </Shell>
    </>
  );
};

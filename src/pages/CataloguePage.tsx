import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  MessageCircle,
  PackageOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { type Product } from '../data/storeData';
import {
  buildWhatsAppGeneralUrl,
  filterAndSortProducts,
  SortOption,
} from '../utils/catalogue';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { Button, EmptyState, ProductCardSkeleton } from '../components/ui';
import { SectionHeader, Shell } from '../components/ui';
import { dexRadius } from '../design-system/tokens';

const VALID_SORTS: SortOption[] = ['featured', 'newest', 'price-asc', 'price-desc'];

export const CataloguePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    products,
    categories,
    storeConfig,
    isLoading,
    error: storeError,
    refreshStoreData,
  } = useStoreData();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const rawCategory = searchParams.get('category');
  const activeCategory: string = rawCategory && rawCategory.trim() ? rawCategory : 'all';

  const rawSort = searchParams.get('sort') as SortOption | null;
  const activeSort: SortOption =
    rawSort && VALID_SORTS.includes(rawSort) ? rawSort : 'featured';

  const searchQuery = searchParams.get('q') ?? '';

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        searchQuery,
        categorySlug: activeCategory,
        sortBy: activeSort,
      }),
    [products, searchQuery, activeCategory, activeSort]
  );

  const activeCategoryName =
    activeCategory === 'all'
      ? 'Full Product Catalogue'
      : categories.find((c) => c.slug === activeCategory)?.name ?? 'Filtered Catalogue';

  useDocumentTitle(
    activeCategory === 'all' ? 'Shop Catalogue' : activeCategoryName,
    storeConfig.brandName
  );

  const updateParams = (updates: {
    q?: string;
    category?: string;
    sort?: SortOption;
  }) => {
    const next = new URLSearchParams(searchParams);

    if (updates.q !== undefined) {
      if (updates.q.trim()) {
        next.set('q', updates.q);
      } else {
        next.delete('q');
      }
    }

    if (updates.category !== undefined) {
      if (updates.category === 'all') {
        next.delete('category');
      } else {
        next.set('category', updates.category);
      }
    }

    if (updates.sort !== undefined) {
      if (updates.sort === 'featured') {
        next.delete('sort');
      } else {
        next.set('sort', updates.sort);
      }
    }

    setSearchParams(next, { replace: true });
  };

  const handleResetAll = () => {
    setSearchParams({}, { replace: true });
  };

  const generalWhatsAppUrl = buildWhatsAppGeneralUrl(
    `Hello ${storeConfig.brandName}, I would like to check product availability.`,
    storeConfig.whatsappNumber
  );

  const showToolbar = products.length > 0;

  return (
    <Shell maxWidth="xl">
      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      {/* Page Header */}
      <section className="bg-[#F7FAF8] border-b border-[#E2EAE5]">
        <div className="py-6 sm:py-10 space-y-2.5">
          <SectionHeader
            eyebrow="Shop"
            title={activeCategoryName}
            description="Browse curated clothing, footwear, bags, and fashion accessories."
          />
        </div>

        {products.length > 0 && (
          <div className="py-4">
            <div className="text-xs text-[#5C6B62] font-mono-num shrink-0 bg-[#FFFFFF] px-3 py-1.5 rounded-full border border-[#E2EAE5]">
              Showing <strong className="text-[#123D2A]">{filteredProducts.length}</strong> of{' '}
              <strong className="text-[#123D2A]">{products.length}</strong> items
            </div>
          </div>
        )}
      </section>

      {/* Filter, Search & Sort Controls + Product Grid */}
      <section className="py-6 sm:py-10 space-y-6">
        {showToolbar && (
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 pb-5 border-b border-[#E2EAE5]">
            {categories.length > 0 ? (
              <div
                role="group"
                aria-label="Filter products by category"
                className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap"
              >
                <button
                  type="button"
                  onClick={() => updateParams({ category: 'all' })}
                  className={`px-4 py-2 text-xs font-semibold rounded-[${dexRadius.full}] transition-colors whitespace-nowrap shrink-0 min-h-[40px] dex-press ${activeCategory === 'all'
                    ? 'bg-[var(--dex-brand)] text-[var(--dex-white)] shadow-xs'
                    : 'bg-[var(--dex-offwhite)] text-[var(--dex-text-secondary)] border border-[var(--dex-border)] hover:border-[var(--dex-border-strong)] hover:text-[var(--dex-forest)]'}`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateParams({ category: cat.slug })}
                    className={`px-4 py-2 text-xs font-semibold rounded-[${dexRadius.full}] transition-colors whitespace-nowrap shrink-0 min-h-[40px] dex-press ${activeCategory === cat.slug
                      ? 'bg-[var(--dex-brand)] text-[var(--dex-white)] shadow-xs'
                      : 'bg-[var(--dex-offwhite)] text-[var(--dex-text-secondary)] border border-[var(--dex-border)] hover:border-[var(--dex-border-strong)] hover:text-[var(--dex-forest)]'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            ) : (
              <div />
            )}

            {/* Search Input & Sorting Select */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <label htmlFor="catalogue-search" className="sr-only">
                  Search products
                </label>
                <Search
                  className="w-4 h-4 text-[var(--dex-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="catalogue-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => updateParams({ q: e.target.value })}
                  placeholder="Search name or SKU…"
                  className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] text-[var(--dex-text-primary)] placeholder:text-[var(--dex-text-muted)] focus:outline-none focus:border-[var(--dex-brand)] min-h-[44px]"
                />
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="catalogue-sort"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dex-text-secondary)] whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sort:</span>
                </label>
                <select
                  id="catalogue-sort"
                  value={activeSort}
                  onChange={(e) => updateParams({ sort: e.target.value as SortOption })}
                  className="flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] text-[var(--dex-text-primary)] font-medium focus:outline-none focus:border-[var(--dex-brand)] min-h-[44px]"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Loading / Error / Empty / Filtered-Empty / Live Grid States */}
        {isLoading && filteredProducts.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : storeError && products.length === 0 ? (
          <EmptyState
            variant="error"
            icon={<AlertCircle className="w-6 h-6" aria-hidden="true" />}
            eyebrow="Connection Issue"
            title="Could not load catalogue"
            description="We had trouble connecting to the product database. Please try again or reach us directly on WhatsApp."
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
            eyebrow="Store Catalogue"
            title="No products published yet"
            description="Our live fashion inventory is currently being updated. Send us a quick WhatsApp message with the item, size, or style you need and we'll confirm availability right away."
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
                <span>Contact Form</span>
              </Link>
            }
          />
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Search className="w-6 h-6" aria-hidden="true" />}
            eyebrow="No Matches"
            title="No matching products found"
            description={`No products matched your current filter${searchQuery ? ` or search query "${searchQuery}"` : ''}. Try clearing your search or switching back to all products.`}
            primaryAction={
              <Button
                variant="primary"
                onClick={handleResetAll}
                leftIcon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
                className="w-full sm:w-auto"
              >
                Reset Search &amp; Filters
              </Button>
            }
          />
        )}
      </section>
    </Shell>
  );
};

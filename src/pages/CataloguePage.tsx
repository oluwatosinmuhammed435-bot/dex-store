import React, {
  Suspense,
  lazy,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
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
import { Button, EmptyState, ProductCardSkeleton, Skeleton } from '../components/ui';

const ProductQuickViewModal = lazy(() =>
  import('../components/ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal }))
);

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

  const urlQuery = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const deferredSearchQuery = useDeferredValue(searchInput);

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const updateParams = useCallback(
    (updates: {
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
    },
    [searchParams, setSearchParams]
  );

  // Sync local search input to URL without thrashing router on every keystroke
  useEffect(() => {
    if (searchInput === urlQuery) return;
    const timer = window.setTimeout(() => {
      updateParams({ q: searchInput });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, updateParams]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        searchQuery: deferredSearchQuery,
        categorySlug: activeCategory,
        sortBy: activeSort,
      }),
    [products, deferredSearchQuery, activeCategory, activeSort]
  );

  const activeCategoryName = useMemo(
    () =>
      activeCategory === 'all'
        ? 'Full Product Catalogue'
        : categories.find((c) => c.slug === activeCategory)?.name ?? 'Filtered Catalogue',
    [activeCategory, categories]
  );

  useDocumentTitle(
    activeCategory === 'all' ? 'Shop Catalogue' : activeCategoryName,
    storeConfig.brandName
  );

  const handleResetAll = useCallback(() => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const generalWhatsAppUrl = useMemo(
    () =>
      buildWhatsAppGeneralUrl(
        `Hello ${storeConfig.brandName}, I would like to check product availability.`,
        storeConfig.whatsappNumber
      ),
    [storeConfig.brandName, storeConfig.whatsappNumber]
  );

  const showToolbar = products.length > 0;

  return (
    <div className="bg-[#FFFFFF]">
      {quickViewProduct && (
        <Suspense fallback={null}>
          <ProductQuickViewModal
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
          />
        </Suspense>
      )}

      {/* Page Header */}
      <section className="bg-[#F7FAF8] border-b border-[#E2EAE5]">
        <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-2.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C6B62]">
            <Link to="/" className="hover:text-[#176B45]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#17231C] font-semibold">Shop</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17231C] tracking-tight">
                {activeCategoryName}
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6B62] max-w-2xl">
                Browse curated clothing, footwear, bags, and fashion accessories.
              </p>
            </div>

            {isLoading && products.length === 0 ? (
              <Skeleton className="h-[30px] w-36 rounded-full shrink-0" />
            ) : (
              products.length > 0 && (
                <div className="text-xs text-[#5C6B62] font-mono-num shrink-0 bg-[#FFFFFF] px-3 py-1.5 rounded-full border border-[#E2EAE5]">
                  Showing <strong className="text-[#123D2A]">{filteredProducts.length}</strong> of{' '}
                  <strong className="text-[#123D2A]">{products.length}</strong> items
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Filter, Search & Sort Controls + Product Grid */}
      <section className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        {isLoading && products.length === 0 ? (
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 pb-5 border-b border-[#E2EAE5]">
            <div className="flex items-center gap-1.5 overflow-hidden pb-1 sm:pb-0">
              <Skeleton className="h-[40px] w-28 rounded-full shrink-0" />
              <Skeleton className="h-[40px] w-24 rounded-full shrink-0" />
              <Skeleton className="h-[40px] w-24 rounded-full shrink-0" />
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Skeleton className="h-[44px] w-full sm:w-64 rounded-xl" />
              <Skeleton className="h-[44px] w-full sm:w-44 rounded-xl" />
            </div>
          </div>
        ) : (
          showToolbar && (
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
                  className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[40px] dex-press ${
                    activeCategory === 'all'
                      ? 'bg-[#176B45] text-[#FFFFFF] shadow-2xs'
                      : 'bg-[#F7FAF8] text-[#5C6B62] border border-[#E2EAE5] hover:border-[#B8DCC5] hover:text-[#123D2A]'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateParams({ category: cat.slug })}
                    className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[40px] dex-press ${
                      activeCategory === cat.slug
                        ? 'bg-[#176B45] text-[#FFFFFF] shadow-2xs'
                        : 'bg-[#F7FAF8] text-[#5C6B62] border border-[#E2EAE5] hover:border-[#B8DCC5] hover:text-[#123D2A]'
                    }`}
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
                  className="w-4 h-4 text-[#5C6B62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="catalogue-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search name or SKU…"
                  className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl text-[#17231C] placeholder:text-[#7B8A80] focus:outline-none focus:border-[#176B45] min-h-[44px]"
                />
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="catalogue-sort"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B62] whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sort:</span>
                </label>
                <select
                  id="catalogue-sort"
                  value={activeSort}
                  onChange={(e) => updateParams({ sort: e.target.value as SortOption })}
                  className="flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl text-[#17231C] font-medium focus:outline-none focus:border-[#176B45] min-h-[44px]"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
          )
        )}

        {/* Loading / Error / Empty / Filtered-Empty / Live Grid States */}
        {isLoading && filteredProducts.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={idx < 2}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Search className="w-6 h-6" aria-hidden="true" />}
            eyebrow="No Matches"
            title="No matching products found"
            description={`No products matched your current filter${
              searchInput ? ` or search query "${searchInput}"` : ''
            }. Try clearing your search or switching back to all products.`}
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
    </div>
  );
};

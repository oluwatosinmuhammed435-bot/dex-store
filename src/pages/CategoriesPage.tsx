import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, LayoutGrid, MessageCircle, RotateCcw } from 'lucide-react';
import { type Product } from '../data/storeData';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { buildWhatsAppGeneralUrl } from '../utils/catalogue';
import { ProductImage } from '../components/ProductImage';
import { ProductCarouselRail } from '../components/ProductCarouselRail';
import { Badge, Button, EmptyState, Skeleton } from '../components/ui';

const ProductQuickViewModal = lazy(() =>
  import('../components/ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal }))
);

export const CategoriesPage: React.FC = () => {
  const {
    products,
    categories,
    storeConfig,
    isLoading,
    error: storeError,
    refreshStoreData,
  } = useStoreData();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useDocumentTitle('Categories', storeConfig.brandName);

  const generalWhatsAppUrl = buildWhatsAppGeneralUrl(
    `Hello ${storeConfig.brandName}, I have a question about your product departments.`,
    storeConfig.whatsappNumber
  );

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

      <section className="bg-[#F7FAF8] border-b border-[#E2EAE5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-2.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C6B62]">
            <Link to="/" className="hover:text-[#176B45]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#17231C] font-semibold">Categories</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17231C] tracking-tight">
            Product Categories
          </h1>
          <p className="text-xs sm:text-sm text-[#5C6B62] max-w-2xl">
            Explore curated departments at {storeConfig.brandName}. Browse each department to inspect specifications, compare items, or order via WhatsApp.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10 sm:space-y-12">
        {isLoading && categories.length === 0 ? (
          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center bg-[#F7FAF8] border border-[#E2EAE5] rounded-2xl p-4 sm:p-7"
              >
                <div className="lg:col-span-4">
                  <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                </div>
                <div className="lg:col-span-8 space-y-3">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-7 w-1/2" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-10 w-44 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : storeError && categories.length === 0 ? (
          <EmptyState
            variant="error"
            icon={<AlertCircle className="w-6 h-6" aria-hidden="true" />}
            eyebrow="Connection Issue"
            title="Could not load categories"
            description="We couldn't reach the store departments right now. Please try again or reach out on WhatsApp."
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
        ) : categories.length === 0 ? (
          <EmptyState
            icon={<LayoutGrid className="w-6 h-6" aria-hidden="true" />}
            eyebrow="Departments"
            title="No categories published yet"
            description="Store departments will appear here once they are published. Looking for clothing, shoes, bags, or accessories? Message our WhatsApp Order Desk directly."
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
                to="/"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#123D2A] bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl hover:bg-[#EAF5EE] hover:border-[#B8DCC5] min-h-[44px] w-full sm:w-auto dex-press"
              >
                <span>Back to Home</span>
              </Link>
            }
          />
        ) : (
          categories.map((category) => {
            const categoryProducts = products.filter(
              (p) => p.categorySlug === category.slug
            );
            const summaryText = category.editorialSummary || category.shortDescription;

            return (
              <section
                key={category.id}
                className="space-y-5 pb-10 border-b border-[#E2EAE5] last:border-b-0 last:pb-0"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center bg-[#F7FAF8] border border-[#E2EAE5] rounded-2xl p-4 sm:p-7 shadow-xs">
                  <div className="lg:col-span-4 rounded-xl overflow-hidden border border-[#E2EAE5] bg-[#FFFFFF]">
                    <ProductImage
                      src={category.image}
                      alt={category.name}
                      aspectClassName="aspect-[16/10]"
                    />
                  </div>

                  <div className="lg:col-span-8 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#176B45] uppercase tracking-wider">
                        Department
                      </span>
                      <Badge variant="brand" className="font-mono-num">
                        {categoryProducts.length}{' '}
                        {categoryProducts.length === 1 ? 'Product' : 'Products'}
                      </Badge>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-[#17231C] tracking-tight">
                      {category.name}
                    </h2>

                    {summaryText && (
                      <p className="text-xs sm:text-sm text-[#5C6B62] leading-relaxed">
                        {summaryText}
                      </p>
                    )}

                    {category.highlights.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5 pt-0.5">
                        {category.highlights.map((item) => (
                          <li
                            key={item}
                            className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E2EAE5] text-[11px] font-medium text-[#123D2A]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="pt-1">
                      <Link
                        to={`/shop?category=${category.slug}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] min-h-[42px] dex-press"
                      >
                        <span>Open {category.name} Catalogue</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>

                {categoryProducts.length > 0 ? (
                  <ProductCarouselRail
                    title={`${category.name} — Swipe to Browse`}
                    products={categoryProducts}
                    viewAllLink={`/shop?category=${category.slug}`}
                    viewAllLabel={`View All ${category.name}`}
                    accentTone="mint"
                    onQuickView={setQuickViewProduct}
                  />
                ) : (
                  <div className="bg-[#F7FAF8] border border-dashed border-[#C6E5D2] rounded-2xl px-4 py-5 text-xs sm:text-sm text-[#5C6B62]">
                    No published products listed in {category.name} yet. Check back soon or explore our main catalogue.
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};

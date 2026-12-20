import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import { type Product } from '../data/storeData';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatNaira,
  getRelatedProducts,
} from '../utils/catalogue';
import {
  fetchProductBySlug,
  getDistinctGalleryItems,
  getMaxOrderQuantity,
} from '../utils/productService';
import { ProductImage } from '../components/ProductImage';
import { ProductCarouselRail } from '../components/ProductCarouselRail';
import { Badge, Skeleton } from '../components/ui';
import { SectionHeader, Shell, Price, AvailabilityBadge } from '../components/ui';
import { dexRadius } from '../design-system/tokens';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, storeConfig } = useStoreData();
  const { addToCart, getItemQuantity, openCartDrawer } = useCart();
  const { showToast } = useToast();

  const contextMatch = slug
    ? products.find((p) => p.slug === slug || p.id === slug) || null
    : null;

  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(contextMatch);
  const [isLoading, setIsLoading] = useState(!contextMatch);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const product = contextMatch ?? fetchedProduct;

  useDocumentTitle(
    isLoading && !product ? 'Loading Product' : product ? product.name : 'Product Not Found',
    storeConfig.brandName
  );

  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    setJustAdded(false);

    if (!slug) return;
    if (contextMatch && !contextMatch.isSample) {
      setFetchedProduct(contextMatch);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(!contextMatch);
    fetchProductBySlug(slug).then((result) => {
      if (isMounted) {
        if (result) {
          setFetchedProduct(result);
        }
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [slug, contextMatch]);

  if (isLoading && !product) {
    return (
      <Shell maxWidth="xl">
        <div className="py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-8 space-y-4">
              <Skeleton className="aspect-[4/5] w-full rounded-[16px]" />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-28 w-full rounded-[16px]" />
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  if (!product) {
    return (
      <Shell maxWidth="xl">
        <div className="py-20 text-center space-y-5">
          <h1 className="text-2xl font-bold text-[#17231C]">Product Not Found</h1>
          <p className="text-sm text-[#5C6B62] max-w-md mx-auto">
            The requested product could not be located in the DEX STORES catalogue.
          </p>
          <div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] min-h-[44px] dex-press"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Catalogue</span>
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  const gallery = getDistinctGalleryItems(product.gallery, product.image, product.name);
  const safeImageIndex = Math.min(selectedImageIndex, Math.max(0, gallery.length - 1));
  const activeGalleryItem = gallery[safeImageIndex] ?? { url: product.image, caption: product.name };
  const currentInCart = getItemQuantity(product.id);
  const isOutOfStock = product.availability === 'Out of Stock';
  const maxQty = getMaxOrderQuantity(product);
  const effectiveQuantity = Math.min(quantity, maxQty);

  const orderPayload = {
    productName: product.name,
    priceNgn: product.priceNgn,
    quantity: effectiveQuantity,
    reference: product.reference,
    category: product.category,
  };

  const whatsappOrderUrl = buildWhatsAppOrderUrl(orderPayload, storeConfig.whatsappNumber, storeConfig.brandName);
  const whatsappMessagePreview = buildWhatsAppOrderMessage(orderPayload, storeConfig.brandName);
  const relatedProducts = getRelatedProducts(products, product, 6);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, effectiveQuantity, false);
    setJustAdded(true);
    showToast({
      variant: 'cart',
      title: `Added ${effectiveQuantity}× ${product.name}`,
      description: `Cart subtotal updated · ${formatNaira(product.priceNgn * effectiveQuantity)}`,
      actionLabel: 'Open Cart',
      onAction: openCartDrawer,
    });
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <Shell maxWidth="xl">
      <div className="bg-[#FFFFFF]">
        {/* Breadcrumb Bar */}
        <div className="bg-[#F7FAF8] border-b border-[#E2EAE5]">
          <div className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center flex-wrap gap-1.5 text-xs text-[#5C6B62]"
            >
              <Link to="/" className="hover:text-[#176B45]">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to="/shop" className="hover:text-[#176B45]">
                Shop
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                to={`/shop?category=${product.categorySlug}`}
                className="hover:text-[#176B45]"
              >
                {product.category}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#17231C] font-semibold truncate max-w-[200px] sm:max-w-xs">
                {product.name}
              </span>
            </nav>

            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B45] hover:text-[#123D2A]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Catalogue</span>
            </Link>
          </div>
        </div>

        {/* Main Product Details Module */}
        <section className="py-6 sm:py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
            {/* Left Column: Product Image & Gallery (8 cols) */}
            <div className="lg:col-span-8 space-y-3.5">
              <div className="border border-[var(--dex-border)] rounded-[${dexRadius.lg}] overflow-hidden bg-[var(--dex-offwhite)] shadow-xs">
                <motion.div
                  key={activeGalleryItem.url}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <ProductImage
                    src={activeGalleryItem.url}
                    srcSet={activeGalleryItem.srcSet}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    alt={product.name}
                    aspectClassName="aspect-[4/5]"
                    priority
                  />
                </motion.div>
              </div>

              {activeGalleryItem.caption && (
                <p className="text-xs text-[var(--dex-text-secondary)] px-1">{activeGalleryItem.caption}</p>
              )}

              {gallery.length > 1 && (
                <div className="pt-1 space-y-2">
                  <p className="text-xs font-semibold text-[var(--dex-text-primary)]">Product Views</p>
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {gallery.map((item, idx) => (
                      <motion.button
                        key={item.url + idx}
                        type="button"
                        onClick={() => setSelectedImageIndex(idx)}
                        aria-label={`Select view ${idx + 1} for ${product.name}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        className={`w-20 sm:w-24 rounded-[${dexRadius.md}] overflow-hidden border-2 shrink-0 ${safeImageIndex === idx
                          ? 'border-[var(--dex-brand)] opacity-100'
                          : 'border-[var(--dex-border)] opacity-75 hover:opacity-100'}`}
                      >
                        <ProductImage
                          src={item.url}
                          srcSet={item.srcSet}
                          sizes="96px"
                          alt={`${product.name} view ${idx + 1}`}
                          aspectClassName="aspect-[4/5]"
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Purchase & Specification Module (4 cols) */}
            <div className="lg:col-span-4 space-y-5">
              <div className="space-y-3 pb-4 border-b border-[var(--dex-border)]">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Link
                    to={`/shop?category=${product.categorySlug}`}
                    className="font-semibold text-[var(--dex-brand)] hover:underline"
                  >
                    {product.category}
                  </Link>
                  <AvailabilityBadge availability={product.availability} />
                  {product.availability === 'In Stock' &&
                    typeof product.stockQuantity === 'number' &&
                    product.stockQuantity > 0 && (
                      <span className="text-[var(--dex-brand)] font-semibold font-mono-num">
                        {product.stockQuantity} in stock
                      </span>
                    )}
                  <span className="text-[var(--dex-text-secondary)] font-mono-num">Ref: {product.reference}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--dex-text-primary)] tracking-tight">
                  {product.name}
                </h1>

                <div className="pt-1 flex items-baseline gap-3">
                  <Price amount={product.priceNgn} variant="xl" />
                  <span className="text-xs text-[var(--dex-text-secondary)]">per unit</span>
                </div>
              </div>

              {/* Product Description */}
              <div className="space-y-1.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--dex-text-secondary)]">
                  Overview &amp; Sizing
                </h2>
                <p className="text-sm text-[var(--dex-text-primary)] leading-relaxed">
                  {product.description || product.shortDescription}
                </p>
              </div>

              {/* Quantity Selector, Add to Cart & WhatsApp Order Module */}
              <div className="p-4 sm:p-5 bg-[var(--dex-offwhite)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="product-quantity-input"
                    className="text-xs sm:text-sm font-semibold text-[var(--dex-text-primary)]"
                  >
                    Select Quantity
                  </label>

                  <div className="inline-flex items-center bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] p-0.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.max(1, Math.min(maxQty, prev) - 1))}
                      disabled={isOutOfStock || effectiveQuantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[var(--dex-text-primary)] hover:bg-[var(--dex-pale)] disabled:opacity-40 dex-press"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <input
                      id="product-quantity-input"
                      type="number"
                      min={1}
                      max={maxQty}
                      disabled={isOutOfStock}
                      value={effectiveQuantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!Number.isNaN(val)) {
                          setQuantity(Math.min(maxQty, Math.max(1, val)));
                        }
                      }}
                      className="w-12 text-center text-sm font-bold text-[var(--dex-text-primary)] font-mono-num focus:outline-none bg-transparent disabled:opacity-45"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.min(maxQty, prev + 1))}
                      disabled={isOutOfStock || effectiveQuantity >= maxQty}
                      aria-label="Increase quantity"
                      className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[var(--dex-text-primary)] hover:bg-[var(--dex-pale)] disabled:opacity-40 dex-press"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-3 border-t border-[var(--dex-border)]">
                  <span className="text-xs font-medium text-[var(--dex-text-secondary)]">
                    Estimated Total ({effectiveQuantity} {effectiveQuantity === 1 ? 'unit' : 'units'})
                  </span>
                  <Price amount={product.priceNgn * effectiveQuantity} variant="lg" />
                </div>

                {/* Dual Primary Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <AnimatePresence mode="wait">
                    {justAdded ? (
                      <motion.button
                        key="added"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        type="button"
                        disabled={isOutOfStock}
                        onClick={handleAddToCart}
                        data-testid="pdp-add-to-cart-button"
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#FFFFFF] rounded-[${dexRadius.lg}] min-h-[46px] disabled:opacity-45 disabled:cursor-not-allowed bg-[var(--dex-fresh)]`}
                      >
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Added to Cart</span>
                      </motion.button>
                    ) : (
                      <motion.button
                        key="default"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        type="button"
                        disabled={isOutOfStock}
                        onClick={handleAddToCart}
                        data-testid="pdp-add-to-cart-button"
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#FFFFFF] rounded-[${dexRadius.lg}] min-h-[46px] disabled:opacity-45 disabled:cursor-not-allowed bg-[var(--dex-brand)] hover:bg-[var(--dex-forest)]`}
                      >
                        <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {isOutOfStock
                            ? 'Out of Stock'
                            : currentInCart > 0
                              ? `Add (${currentInCart} in cart)`
                              : 'Add to Cart'}
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="pdp-whatsapp-order-link"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--dex-forest)] bg-[var(--dex-white)] border border-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] min-h-[46px] dex-press"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isOutOfStock ? 'Enquire on WhatsApp' : 'Order on WhatsApp'}</span>
                  </a>
                </div>

                {/* Pre-filled Message Preview */}
                <div className="pt-1 space-y-1.5">
                  <p className="text-[11px] font-semibold text-[var(--dex-text-secondary)]">
                    Prepared WhatsApp Order Sheet:
                  </p>
                  <pre
                    data-testid="whatsapp-message-preview"
                    className="p-3 bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.md}] text-[11px] text-[var(--dex-text-primary)] font-mono-num whitespace-pre-wrap leading-relaxed"
                  >
                    {whatsappMessagePreview}
                  </pre>
                </div>
              </div>

              {/* Specifications Table */}
              {product.specifications.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--dex-text-secondary)]">
                    Product Specifications
                  </h2>
                  <dl className="divide-y divide-[var(--dex-border)] border border-[var(--dex-border)] rounded-[${dexRadius.md}] bg-[var(--dex-white)] px-4 text-xs">
                    {product.specifications.map((spec) => (
                      <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                        <dt className="text-[var(--dex-text-secondary)]">{spec.label}</dt>
                        <dd className="text-[var(--dex-text-primary)] font-semibold text-right">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Slideable Related Products Rail */}
      {relatedProducts.length > 0 && (
        <section className="py-10 sm:py-12 bg-[#F7FAF8] border-t border-[#E2EAE5]">
          <Shell maxWidth="xl">
            <ProductCarouselRail
              title="Related Products"
              subtitle="Explore matching pieces or similar styles"
              products={relatedProducts}
              viewAllLink="/shop"
              viewAllLabel="Browse All"
              accentTone="mint"
            />
          </Shell>
        </section>
      )}
    </Shell>
  );
};

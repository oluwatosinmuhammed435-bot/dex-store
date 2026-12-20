import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { type Product } from '../data/storeData';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  buildWhatsAppCartOrderMessage,
  buildWhatsAppCartOrderUrl,
  formatNaira,
} from '../utils/catalogue';
import { getMaxOrderQuantity } from '../utils/productService';
import { ProductImage } from '../components/ProductImage';
import { ProductCarouselRail } from '../components/ProductCarouselRail';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { SectionHeader, Shell, Price } from '../components/ui';
import { dexRadius } from '../design-system/tokens';

export const CartPage: React.FC = () => {
  const { items, totalItems, subtotalNgn, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const { products, storeConfig } = useStoreData();
  useDocumentTitle('Shopping Cart', storeConfig.brandName);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const whatsappUrl = buildWhatsAppCartOrderUrl(items, storeConfig.whatsappNumber, storeConfig.brandName);
  const whatsappPreview = buildWhatsAppCartOrderMessage(items, storeConfig.brandName);

  return (
    <Shell maxWidth="xl">
      <div className="bg-[#F7FAF8] min-h-[75vh]">
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />

        {/* Header & Breadcrumbs */}
        <section className="bg-[#FFFFFF] border-b border-[#E2EAE5]">
          <div className="py-6 sm:py-8 space-y-2">
            <SectionHeader
              eyebrow="Shopping Cart"
              title={`Shopping Cart (${totalItems})`}
              ctaLabel="Continue Shopping"
              ctaTo="/shop"
            />
          </div>
        </section>

        <section className="py-7 sm:py-9 space-y-10">
          {items.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E2EAE5] rounded-2xl p-8 sm:p-10 text-center max-w-lg mx-auto space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[#EAF5EE] border border-[#C6E5D2] text-[#176B45] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-bold text-[#17231C]">Your cart is empty</h2>
              <p className="text-xs sm:text-sm text-[#5C6B62]">
                Explore our catalogue of clothing, shoes, bags, and fashion accessories to add items to your cart.
              </p>
              <div className="pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] min-h-[44px] dex-press"
                >
                  <span>Browse Products</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
              {/* Cart Items List (8 cols) */}
              <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E2EAE5] rounded-2xl overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 bg-[var(--dex-offwhite)] border-b border-[var(--dex-border)] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--dex-text-primary)]">
                    Cart Items ({items.length} {items.length === 1 ? 'product' : 'products'})
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-[var(--dex-text-secondary)] hover:text-red-700 transition-colors"
                  >
                    Clear Cart
                  </button>
                </div>

                <AnimatePresence>
                  <ul className="divide-y divide-[#E2EAE5]">
                    {items.map(({ product, quantity }) => (
                      <motion.li
                        key={product.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <Link
                          to={`/product/${product.slug}`}
                          className="w-20 h-20 rounded-[${dexRadius.md}] overflow-hidden border border-[var(--dex-border)] shrink-0 bg-[var(--dex-offwhite)]"
                        >
                          <ProductImage
                            src={product.image}
                            alt={product.name}
                            aspectClassName="aspect-square"
                          />
                        </Link>
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--dex-text-secondary)]">
                            <span className="text-[var(--dex-brand)] font-semibold">{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">{product.reference}</span>
                          </div>
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-sm sm:text-base font-semibold text-[var(--dex-text-primary)] hover:text-[var(--dex-brand)] block"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs sm:text-sm font-bold text-[var(--dex-deep)] font-mono-num">
                            <Price amount={product.priceNgn} variant="sm" /> <span className="font-normal text-[var(--dex-text-secondary)]">each</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--dex-border)]">
                        <div className="inline-flex items-center border border-[var(--dex-border)] rounded-[${dexRadius.lg}] bg-[var(--dex-offwhite)] p-0.5">
                          <motion.button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            whileTap={{ scale: 0.95 }}
                            transition={{ duration: 0.1, ease: 'easeOut' }}
                            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[var(--dex-text-primary)] hover:bg-[var(--dex-pale)]"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </motion.button>
                          <span className="w-9 text-center text-xs font-bold font-mono-num text-[var(--dex-deep)]">
                            {quantity}
                          </span>
                          <motion.button
                            type="button"
                            disabled={quantity >= getMaxOrderQuantity(product)}
                            onClick={() =>
                              updateQuantity(product.id, Math.min(getMaxOrderQuantity(product), quantity + 1))
                            }
                            aria-label={`Increase quantity of ${product.name}`}
                            whileTap={{ scale: 0.95 }}
                            transition={{ duration: 0.1, ease: 'easeOut' }}
                            className={`w-9 h-9 inline-flex items-center justify-center rounded-lg text-[var(--dex-text-primary)] hover:bg-[var(--dex-pale)] disabled:opacity-40 ${quantity >= getMaxOrderQuantity(product) ? 'disabled:cursor-not-allowed' : ''}`}
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </motion.button>
                        </div>

                        <div className="text-right min-w-[90px]">
                          <p className="text-sm font-bold text-[var(--dex-deep)] font-mono-num">
                            <Price amount={product.priceNgn * quantity} variant="base" />
                          </p>
                        </div>

                        <motion.button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          whileTap={{ scale: 0.95 }}
                          transition={{ duration: 0.1, ease: 'easeOut' }}
                          className="p-2 text-[var(--dex-text-muted)] hover:text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </motion.li>
                  ))}
                </ul>
                </AnimatePresence>
              </div>

              {/* Order Summary & WhatsApp Checkout (4 cols) */}
              <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E2EAE5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
                <h2 className="text-base font-bold text-[#17231C] pb-3 border-b border-[#E2EAE5]">
                  Cart Order Summary
                </h2>

                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-[#5C6B62]">
                    <span>Total Quantity</span>
                    <span className="font-mono-num font-semibold text-[var(--dex-text-primary)]">
                      {totalItems} {totalItems === 1 ? 'unit' : 'units'}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-[var(--dex-border)]">
                    <span className="font-semibold text-[var(--dex-text-primary)]">Estimated Total</span>
                    <Price amount={subtotalNgn} variant="xl" />
                  </div>
                </div>

                <motion.a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#FFFFFF] bg-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-forest)] min-h-[48px] shadow-xs"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send Cart Order on WhatsApp</span>
                </motion.a>

                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-semibold text-[var(--dex-text-secondary)]">
                    Prepared Multi-Item WhatsApp Message:
                  </p>
                  <pre className="p-3 bg-[var(--dex-offwhite)] border border-[var(--dex-border)] rounded-[${dexRadius.md}] text-[11px] text-[var(--dex-text-primary)] font-mono-num whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                    {whatsappPreview}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* Slideable Product Recommendations Rail */}
          <ProductCarouselRail
            title="Recommended Products to Add"
            subtitle="Swipe left or right to browse more items"
            products={products}
            viewAllLink="/shop"
            viewAllLabel="Full Catalogue"
            accentTone="mint"
            onQuickView={setQuickViewProduct}
          />
        </section>
      </div>
    </Shell>
  );
};

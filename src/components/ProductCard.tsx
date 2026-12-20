import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Eye, MessageCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import { Product } from '../data/storeData';
import { buildWhatsAppOrderUrl, formatNaira } from '../utils/catalogue';
import { getMaxOrderQuantity } from '../utils/productService';
import { ProductImage } from './ProductImage';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { AvailabilityBadge, Price } from '../components/ui';
import { dexRadius } from '../design-system/tokens';
import { pressFeedback } from '../design-system/motion';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  onQuickView?: (product: Product) => void;
}

const ProductCardInner: React.FC<ProductCardProps> = ({
  product,
  compact = false,
  onQuickView,
}) => {
  const { addToCart, updateQuantity, getItemQuantity, openCartDrawer } = useCart();
  const { storeConfig } = useStoreData();
  const { showToast } = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const quantityInCart = getItemQuantity(product.id);
  const isOutOfStock = product.availability === 'Out of Stock';
  const maxQty = getMaxOrderQuantity(product);

  const whatsappUrl = buildWhatsAppOrderUrl(
    {
      productName: product.name,
      priceNgn: product.priceNgn,
      quantity: Math.max(1, quantityInCart),
      reference: product.reference,
      category: product.category,
    },
    storeConfig.whatsappNumber,
    storeConfig.brandName
  );

  const handleAddToCart = () => {
    addToCart(product, 1, false);
    setJustAdded(true);
    showToast({
      variant: 'cart',
      title: `Added "${product.name}"`,
      description: `${formatNaira(product.priceNgn)} · Tap to review your order`,
      actionLabel: 'View Cart',
      onAction: openCartDrawer,
    });
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article
      className={`group w-full min-w-0 flex flex-col justify-between bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] overflow-hidden shadow-xs dex-card-interactive`}
    >
      {/* Media & Product Summary */}
      <div>
        <div className="relative bg-[var(--dex-offwhite)] overflow-hidden">
          <Link
            to={`/product/${product.slug}`}
            className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--dex-brand)]"
            aria-label={`View details for ${product.name}`}
          >
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="overflow-hidden"
            >
              <ProductImage
                src={product.image}
                alt={product.name}
                aspectClassName="aspect-[4/5]"
              />
            </motion.div>
          </Link>

          {/* Subtle Top-Left Featured Pill */}
          {product.featured && !compact && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold bg-[var(--dex-white)]/95 backdrop-blur-xs text-[var(--dex-forest)] border border-[var(--dex-sage)] rounded-[${dexRadius.full}] shadow-xs pointer-events-none">
              Featured
            </span>
          )}

          {/* Quick View Trigger */}
          {onQuickView && (
            <motion.button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              title="Quick preview"
              variants={pressFeedback}
              className="absolute top-2 right-2 w-9 h-9 rounded-[${dexRadius.full}] bg-[var(--dex-white)]/95 backdrop-blur-xs border border-[var(--dex-border)] text-[var(--dex-forest)] hover:bg-[var(--dex-pale)] hover:border-[var(--dex-border-strong)] inline-flex items-center justify-center shadow-xs sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 transition-opacity duration-150"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          )}
        </div>

        <div className="p-3 sm:p-3.5 space-y-1.5">
          {/* Category + Availability Badge */}
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
            <span className="font-semibold text-[var(--dex-brand)] truncate">
              {product.category}
            </span>
            <AvailabilityBadge availability={product.availability} className="!px-1.5 !py-0 !text-[10px]" />
          </div>

          {/* Product Name */}
          <h3 className="text-xs sm:text-sm font-semibold text-[var(--dex-text-primary)] leading-snug line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem]">
            <Link
              to={`/product/${product.slug}`}
              className="hover:text-[var(--dex-brand)] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          {/* Price + Reference */}
          <div className="pt-0.5 flex items-baseline justify-between gap-1">
            <Price amount={product.priceNgn} variant="base" />
            {!compact && (
              <span className="hidden sm:inline text-[10px] text-[var(--dex-text-muted)] font-mono-num">
                {product.reference}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="px-2 pb-2.5 sm:px-3.5 sm:pb-3.5 pt-1 flex items-center gap-1 sm:gap-1.5 min-w-0">
        {quantityInCart === 0 ? (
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
                aria-label={`Add ${product.name} to cart`}
                className={`min-w-0 flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 text-[11px] sm:text-xs font-semibold rounded-[${dexRadius.lg}] whitespace-nowrap min-h-[38px] sm:min-h-[40px] disabled:opacity-45 disabled:cursor-not-allowed bg-[var(--dex-fresh)] text-[var(--dex-white)]`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Added</span>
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
                aria-label={`Add ${product.name} to cart`}
                className={`min-w-0 flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 text-[11px] sm:text-xs font-semibold rounded-[${dexRadius.lg}] whitespace-nowrap min-h-[38px] sm:min-h-[40px] disabled:opacity-45 disabled:cursor-not-allowed bg-[var(--dex-brand)] text-[var(--dex-white)] hover:bg-[var(--dex-forest)]`}
              >
                {isOutOfStock ? (
                  <span>Out of Stock</span>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="min-[390px]:hidden">Add</span>
                    <span className="hidden min-[390px]:inline">Add to Cart</span>
                  </>
                )}
              </motion.button>
            )}
          </AnimatePresence>
        ) : (
          <div className="min-w-0 flex-1 flex items-center justify-between bg-[var(--dex-pale)] border border-[var(--dex-sage)] rounded-[${dexRadius.lg}] min-h-[44px] px-1 sm:px-1.5">
            <motion.button
              type="button"
              onClick={() => updateQuantity(product.id, quantityInCart - 1)}
              aria-label={`Decrease cart quantity for ${product.name}`}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.1, ease: 'easeOut' }}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg bg-[var(--dex-white)] text-[var(--dex-forest)] hover:bg-[var(--dex-mint)] shrink-0"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
            <span className="text-xs font-bold text-[var(--dex-deep)] font-mono-num px-1">
              {quantityInCart}
            </span>
            <motion.button
              type="button"
              disabled={quantityInCart >= maxQty}
              onClick={handleAddToCart}
              aria-label={`Increase cart quantity for ${product.name}`}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.1, ease: 'easeOut' }}
              className={`w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg bg-[var(--dex-brand)] text-[var(--dex-white)] disabled:opacity-40 shrink-0 ${quantityInCart >= maxQty ? 'disabled:cursor-not-allowed' : ''}`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          </div>
        )}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Order ${product.name} on WhatsApp`}
          title="Order directly on WhatsApp"
          className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 text-[var(--dex-forest)] bg-[var(--dex-offwhite)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] hover:border-[var(--dex-border-strong)] shrink-0 dex-press"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
};

export const ProductCard = React.memo(ProductCardInner);

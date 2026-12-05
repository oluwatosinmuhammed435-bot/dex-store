export type CategorySlug = 'clothing' | 'shoes' | 'bags-accessories' | (string & {});

export type CategoryName = 'Clothing' | 'Shoes' | 'Bags & Accessories' | (string & {});

export type AvailabilityStatus = 'In Stock' | 'Available on Order' | 'Out of Stock';

export interface CategoryItem {
  id: string;
  slug: CategorySlug;
  name: CategoryName;
  shortDescription: string;
  editorialSummary: string;
  image: string;
  highlights: string[];
  isActive?: boolean;
  isSample?: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  reference: string;
  name: string;
  category: CategoryName;
  categorySlug: CategorySlug;
  categoryId?: string | null;
  priceNgn: number;
  stockQuantity?: number;
  availability: AvailabilityStatus;
  featured: boolean;
  recentlyAdded: boolean;
  isActive?: boolean;
  isSample?: boolean;
  createdAtOrder: number;
  updatedAt?: string | null;
  shortDescription: string;
  description: string;
  image: string;
  gallery: {
    url: string;
    caption: string;
  }[];
  specifications: ProductSpecification[];
}

export interface PromotionalBannerConfig {
  id: string;
  eyebrow: string;
  headline: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
}

export interface StoreConfig {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  whatsappDisplayPlaceholder: string;
  emailPlaceholder: string;
  addressPlaceholder: string;
  businessHoursPlaceholder: string;
  sampleInventoryNotice: string;
}

export const STORE_CONFIG: StoreConfig = {
  brandName: 'DEX STORES',
  tagline: 'Curated Clothing, Footwear, Bags & Fashion Accessories',
  whatsappNumber: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_NUMBER) || '2340000000000',
  whatsappDisplayPlaceholder: '+234 (000) 000-0000 (Configurable Business Line)',
  emailPlaceholder: 'enquiries@dexstores.example (Placeholder)',
  addressPlaceholder: 'Commercial Trade Corridor, Lagos, Nigeria (Address Placeholder)',
  businessHoursPlaceholder: 'Monday – Saturday, 8:30 AM – 6:00 PM WAT',
  sampleInventoryNotice: '',
};

export const HERO_SHOWCASE_IMAGE = '/images/hero-fashion-1120.v1.webp';
export const HERO_SHOWCASE_SRCSET =
  '/images/hero-fashion-480.v1.webp 480w, /images/hero-fashion-640.v1.webp 640w, /images/hero-fashion-760.v1.webp 760w, /images/hero-fashion-1120.v1.webp 1120w';
export const HERO_SHOWCASE_SIZES = '(max-width: 1023px) calc(100vw - 28px), 560px';

export const PROMOTIONAL_BANNER: PromotionalBannerConfig = {
  id: 'promo-whatsapp-fashion-desk',
  eyebrow: 'Direct WhatsApp Order Desk',
  headline: 'Effortless Ordering for Clothing, Shoes, Bags & Accessories',
  description:
    'Pick your pieces, choose the quantity you need, and send a neat itemized order directly to our WhatsApp desk for quick size checks and delivery confirmation.',
  primaryCtaLabel: 'Browse Full Catalogue',
  primaryCtaLink: '/shop',
};

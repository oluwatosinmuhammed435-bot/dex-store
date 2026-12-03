import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatNaira,
  filterAndSortProducts,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  isValidWhatsAppNumber,
  getRelatedProducts,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  calculateCartTotals,
  buildWhatsAppCartOrderMessage,
} from './catalogue';
import type { Product } from '../data/storeData';

const TEST_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    slug: 'tailored-linen-overshirt',
    reference: 'DEX-CL-101',
    name: 'Tailored Linen Overshirt',
    category: 'Clothing',
    categorySlug: 'clothing',
    priceNgn: 45000,
    availability: 'In Stock',
    featured: true,
    recentlyAdded: false,
    createdAtOrder: 5,
    shortDescription: 'Breathable olive-green linen overshirt with clean horn buttons.',
    description: 'Relaxed everyday overshirt cut from medium-weight washed linen.',
    image: '',
    gallery: [],
    specifications: [],
  },
  {
    id: 'prod-2',
    slug: 'minimalist-leather-sneakers',
    reference: 'DEX-SH-205',
    name: 'Minimalist Leather Sneakers',
    category: 'Shoes',
    categorySlug: 'shoes',
    priceNgn: 75000,
    availability: 'In Stock',
    featured: true,
    recentlyAdded: true,
    createdAtOrder: 8,
    shortDescription: 'Full-grain off-white leather low-top court sneakers.',
    description: 'Cushioned insole and stitched rubber cupsole.',
    image: '',
    gallery: [],
    specifications: [],
  },
  {
    id: 'prod-3',
    slug: 'structured-crossbody-bag',
    reference: 'DEX-BG-301',
    name: 'Structured Crossbody Bag',
    category: 'Bags & Accessories',
    categorySlug: 'bags-accessories',
    priceNgn: 32000,
    availability: 'In Stock',
    featured: true,
    recentlyAdded: false,
    createdAtOrder: 4,
    shortDescription: 'Pebbled leather crossbody bag with adjustable strap.',
    description: 'Compact everyday carry with interior zip pocket.',
    image: '',
    gallery: [],
    specifications: [],
  },
  {
    id: 'prod-4',
    slug: 'relaxed-pleated-trousers',
    reference: 'DEX-CL-108',
    name: 'Relaxed Pleated Trousers',
    category: 'Clothing',
    categorySlug: 'clothing',
    priceNgn: 38000,
    availability: 'In Stock',
    featured: false,
    recentlyAdded: true,
    createdAtOrder: 7,
    shortDescription: 'Tailored cotton-twill trousers with single front pleats.',
    description: 'Versatile mid-rise cut for smart-casual wear.',
    image: '',
    gallery: [],
    specifications: [],
  },
];

test('formatNaira formats Nigerian Naira with symbol and thousands separators', () => {
  assert.equal(formatNaira(185000), '₦185,000');
  assert.equal(formatNaira(42000), '₦42,000');
  assert.equal(formatNaira(0), '₦0');
});

test('filterAndSortProducts filters by categorySlug accurately', () => {
  const clothing = filterAndSortProducts(TEST_PRODUCTS, { categorySlug: 'clothing' });
  assert.equal(clothing.length, 2);
  assert.ok(clothing.every((item) => item.categorySlug === 'clothing'));

  const shoes = filterAndSortProducts(TEST_PRODUCTS, { categorySlug: 'shoes' });
  assert.equal(shoes.length, 1);
  assert.ok(shoes.every((item) => item.categorySlug === 'shoes'));
});

test('filterAndSortProducts filters by search query across name and reference', () => {
  const shirtMatches = filterAndSortProducts(TEST_PRODUCTS, { searchQuery: 'Overshirt' });
  assert.equal(shirtMatches.length, 1);
  assert.equal(shirtMatches[0].name, 'Tailored Linen Overshirt');

  const refMatches = filterAndSortProducts(TEST_PRODUCTS, { searchQuery: 'DEX-SH-205' });
  assert.equal(refMatches.length, 1);
  assert.equal(refMatches[0].name, 'Minimalist Leather Sneakers');

  const emptyMatches = filterAndSortProducts(TEST_PRODUCTS, { searchQuery: 'nonexistent-xyz-999' });
  assert.equal(emptyMatches.length, 0);
});

test('filterAndSortProducts sorts by price ascending and descending', () => {
  const lowToHigh = filterAndSortProducts(TEST_PRODUCTS, { sortBy: 'price-asc' });
  for (let i = 1; i < lowToHigh.length; i++) {
    assert.ok(lowToHigh[i].priceNgn >= lowToHigh[i - 1].priceNgn);
  }

  const highToLow = filterAndSortProducts(TEST_PRODUCTS, { sortBy: 'price-desc' });
  for (let i = 1; i < highToLow.length; i++) {
    assert.ok(highToLow[i].priceNgn <= highToLow[i - 1].priceNgn);
  }
});

test('buildWhatsAppOrderMessage and buildWhatsAppOrderUrl include product details and quantity', () => {
  const payload = {
    productName: 'Tailored Linen Overshirt',
    priceNgn: 45000,
    quantity: 2,
    reference: 'DEX-CL-101',
    category: 'Clothing',
  };

  const message = buildWhatsAppOrderMessage(payload);
  assert.ok(message.includes('Tailored Linen Overshirt'));
  assert.ok(message.includes('DEX-CL-101'));
  assert.ok(message.includes('₦45,000'));
  assert.ok(message.includes('Quantity: 2'));
  assert.ok(message.includes('₦90,000'));

  const url = buildWhatsAppOrderUrl(payload, '2340000000000');
  assert.ok(url.startsWith('https://wa.me/2340000000000?text='));
  assert.ok(decodeURIComponent(url).includes('Tailored Linen Overshirt'));
});

test('getRelatedProducts excludes the current product and prioritizes same category', () => {
  const current = TEST_PRODUCTS[0];
  const related = getRelatedProducts(TEST_PRODUCTS, current, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((p) => p.id !== current.id));
  assert.equal(related[0].categorySlug, current.categorySlug);
});

test('cart state helpers add, update, remove, and compute multi-item WhatsApp summary', () => {
  let cart = addItemToCart([], TEST_PRODUCTS[0], 1); // 45,000
  cart = addItemToCart(cart, TEST_PRODUCTS[0], 2); // now qty 3 => 135,000
  cart = addItemToCart(cart, TEST_PRODUCTS[2], 1); // + 32,000 => 167,000

  const totals = calculateCartTotals(cart);
  assert.equal(totals.totalItems, 4);
  assert.equal(totals.subtotalNgn, 167000);

  const msg = buildWhatsAppCartOrderMessage(cart);
  assert.ok(msg.includes('1. Tailored Linen Overshirt (Ref: DEX-CL-101) — Qty: 3'));
  assert.ok(msg.includes('2. Structured Crossbody Bag (Ref: DEX-BG-301) — Qty: 1'));
  assert.ok(msg.includes('Cart Subtotal: ₦167,000'));

  cart = updateCartItemQuantity(cart, TEST_PRODUCTS[0].id, 1);
  assert.equal(calculateCartTotals(cart).totalItems, 2);

  cart = removeCartItem(cart, TEST_PRODUCTS[2].id);
  assert.equal(cart.length, 1);
});

test('isValidWhatsAppNumber rejects placeholders and accepts real international numbers', () => {
  assert.equal(isValidWhatsAppNumber('2340000000000'), false);
  assert.equal(isValidWhatsAppNumber('0000000'), false);
  assert.equal(isValidWhatsAppNumber('12345'), false);
  assert.equal(isValidWhatsAppNumber('2348012345678'), true);
  assert.equal(isValidWhatsAppNumber('+234 801 234 5678'), true);
});

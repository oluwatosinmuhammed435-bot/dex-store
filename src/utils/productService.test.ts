import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractStorageObjectPath,
  fetchProductBySlug,
  fetchStorefrontCategories,
  fetchStorefrontProducts,
  fetchStoreSettings,
  formatWhatsAppDisplay,
  getCardImageSrcSet,
  getDistinctGalleryItems,
  getMaxOrderQuantity,
  mapDatabaseCategoryToItem,
  mapDatabaseProductToProduct,
  resolveWhatsAppDisplay,
} from './productService';

test('extractStorageObjectPath extracts bucket-relative object key cleanly', () => {
  const url =
    'https://amxzpbilefkejbpkivgx.supabase.co/storage/v1/object/public/product-images/products/corolla-123/card.webp?t=99';
  assert.equal(extractStorageObjectPath(url), 'products/corolla-123/card.webp');
  assert.equal(extractStorageObjectPath('/src/assets/images/sample.jpg'), null);
  assert.equal(extractStorageObjectPath(''), null);
});

test('mapDatabaseProductToProduct maps live schema columns to Product interface', () => {
  const mapped = mapDatabaseProductToProduct({
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Ceramic Brake Pad Kit',
    slug: 'ceramic-brake-pad-kit-123',
    reference: 'DEX-CER-4421',
    category_id: '22222222-2222-2222-2222-222222222222',
    price_ngn: '95000',
    stock_quantity: 12,
    availability: 'In Stock',
    featured: true,
    description: 'Low-dust ceramic brake pads engineered for quiet operation.',
    image_url: 'https://cdn.example/product-images/products/pad/card.webp',
    gallery: [
      'https://cdn.example/product-images/products/pad/full.webp',
      'https://cdn.example/product-images/products/pad/card.webp',
    ],
    specifications: { Axle: 'Front', Compound: 'Ceramic' },
    is_active: true,
    created_at: '2026-11-20T10:00:00Z',
    updated_at: '2026-11-21T12:00:00Z',
    categories: {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'Car Parts',
      slug: 'car-parts',
    },
  });

  assert.equal(mapped.name, 'Ceramic Brake Pad Kit');
  assert.equal(mapped.priceNgn, 95000);
  assert.equal(mapped.stockQuantity, 12);
  assert.equal(mapped.category, 'Car Parts');
  assert.equal(mapped.categorySlug, 'car-parts');
  assert.equal(mapped.image, 'https://cdn.example/product-images/products/pad/card.webp');
  assert.equal(mapped.gallery.length, 2);
  assert.equal(mapped.gallery[0].url, 'https://cdn.example/product-images/products/pad/full.webp');
  assert.deepEqual(mapped.specifications, [
    { label: 'Axle', value: 'Front' },
    { label: 'Compound', value: 'Ceramic' },
  ]);
  assert.equal(mapped.isSample, false);
  assert.equal(mapped.isActive, true);
  assert.equal(mapped.updatedAt, '2026-11-21T12:00:00Z');
});

test('mapDatabaseCategoryToItem normalizes DB category row cleanly', () => {
  const cat = mapDatabaseCategoryToItem({
    id: 'cat-1',
    name: 'Performance Tuning',
    slug: 'performance-tuning',
    image_url: 'https://cdn.example/product-images/categories/tuning.webp',
    is_active: true,
  });

  assert.equal(cat.name, 'Performance Tuning');
  assert.equal(cat.slug, 'performance-tuning');
  assert.equal(cat.image, 'https://cdn.example/product-images/categories/tuning.webp');
  assert.equal(cat.shortDescription, '');
  assert.equal(cat.editorialSummary, '');
  assert.deepEqual(cat.highlights, []);
  assert.equal(cat.isActive, true);
  assert.equal(cat.isSample, false);
});

test('mapDatabaseCategoryToItem preserves live descriptions and highlights without static seed fallback', () => {
  const cat = mapDatabaseCategoryToItem({
    id: 'cat-2',
    name: 'Car Parts',
    slug: 'car-parts',
    short_description: 'Live short description',
    editorial_summary: 'Live editorial summary',
    highlights: ['OEM Lamps', 'Brake Hardware'],
    image_url: 'https://cdn.example/product-images/categories/parts.webp',
    is_active: true,
  });

  assert.equal(cat.shortDescription, 'Live short description');
  assert.equal(cat.editorialSummary, 'Live editorial summary');
  assert.deepEqual(cat.highlights, ['OEM Lamps', 'Brake Hardware']);

  const emptyCat = mapDatabaseCategoryToItem({
    id: 'cat-3',
    name: 'Car Parts',
    slug: 'car-parts',
    image_url: '',
    is_active: true,
  });

  assert.equal(emptyCat.shortDescription, '');
  assert.equal(emptyCat.editorialSummary, '');
  assert.equal(emptyCat.image, '');
  assert.deepEqual(emptyCat.highlights, []);
});

test('mapDatabaseProductToProduct reads stock_quantity and safely falls back to legacy stock column', () => {
  const legacyMapped = mapDatabaseProductToProduct({
    id: '33333333-3333-3333-3333-333333333333',
    name: 'Legacy Stock Rotor',
    slug: 'legacy-stock-rotor',
    price_ngn: 45000,
    stock: 7,
    short_description: 'Direct short summary',
    description: 'Longer description text',
  });

  assert.equal(legacyMapped.stockQuantity, 7);
  assert.equal(legacyMapped.availability, 'In Stock');
  assert.equal(legacyMapped.shortDescription, 'Direct short summary');
});

test('storefront fetchers return clean empty data without hardcoded samples when Supabase is unconfigured', async () => {
  const products = await fetchStorefrontProducts();
  assert.deepEqual(products, []);

  const catResult = await fetchStorefrontCategories();
  assert.deepEqual(catResult.categories, []);
  assert.equal(catResult.hasLiveCategories, false);

  const single = await fetchProductBySlug('toyota-corolla-headlamp');
  assert.equal(single, null);

  const settings = await fetchStoreSettings();
  assert.equal(settings.isLive, false);
  assert.equal(settings.config.sampleInventoryNotice, '');
});

test('formatWhatsAppDisplay and resolveWhatsAppDisplay override stale placeholder strings', () => {
  assert.equal(formatWhatsAppDisplay('2348012345678'), '+234 801 234 5678');
  assert.equal(formatWhatsAppDisplay('447700900123'), '+447700900123');

  assert.equal(
    resolveWhatsAppDisplay(
      '+234 (000) 000-0000 (Configurable Business Line)',
      '2348012345678',
      '+234 (000) 000-0000'
    ),
    '+234 801 234 5678'
  );

  assert.equal(
    resolveWhatsAppDisplay('+234 801 234 5678', '2348012345678', '+234 (000) 000-0000'),
    '+234 801 234 5678'
  );

  assert.equal(
    resolveWhatsAppDisplay('+234 800 000 0001', '2348099999999', '+234 (000) 000-0000'),
    '+234 809 999 9999'
  );
});

test('getDistinctGalleryItems collapses responsive size variants into one slide with srcSet while keeping distinct photos', () => {
  const base = 'https://cdn.example/product-images/products/headlamp-1';
  const items = getDistinctGalleryItems(
    [
      { url: `${base}/card.webp`, caption: 'Primary photo' },
      { url: `${base}/thumb.webp`, caption: 'Primary thumb' },
      { url: `${base}/detail.webp`, caption: 'Primary detail' },
      { url: `${base}/full.webp`, caption: 'Primary full' },
      { url: 'https://cdn.example/product-images/products/headlamp-1-extra-1.webp?t=1', caption: 'Side angle' },
      { url: 'https://cdn.example/product-images/products/headlamp-1-extra-1.webp?t=2', caption: 'Duplicate query' },
      { url: 'https://cdn.example/product-images/products/headlamp-1-extra-2.webp', caption: 'Rear connector' },
    ],
    `${base}/card.webp`,
    'Corolla Headlamp'
  );

  assert.equal(items.length, 3);
  assert.equal(items[0].url, `${base}/full.webp`);
  assert.equal(
    items[0].srcSet,
    `${base}/thumb.webp 200w, ${base}/card.webp 400w, ${base}/detail.webp 800w, ${base}/full.webp 1200w`
  );
  assert.equal(items[1].url, 'https://cdn.example/product-images/products/headlamp-1-extra-1.webp?t=1');
  assert.equal(items[2].url, 'https://cdn.example/product-images/products/headlamp-1-extra-2.webp');

  const fallbackOnly = getDistinctGalleryItems([], `${base}/card.webp`, 'Corolla Headlamp');
  assert.deepEqual(fallbackOnly, [{ url: `${base}/card.webp`, caption: 'Corolla Headlamp' }]);
});

test('getMaxOrderQuantity caps In Stock products to live stockQuantity and allows up to 99 otherwise', () => {
  const baseProduct = mapDatabaseProductToProduct({
    id: '44444444-4444-4444-4444-444444444444',
    name: 'Brake Rotor',
    slug: 'brake-rotor',
    price_ngn: 55000,
    stock_quantity: 4,
    availability: 'In Stock',
  });
  assert.equal(getMaxOrderQuantity(baseProduct), 4);

  assert.equal(getMaxOrderQuantity({ ...baseProduct, stockQuantity: 150 }), 99);
  assert.equal(
    getMaxOrderQuantity({ ...baseProduct, availability: 'Available on Order', stockQuantity: 0 }),
    99
  );
});

test('getCardImageSrcSet builds ordered responsive srcSet from stored WebP variants', () => {
  const base = 'https://cdn.example/product-images/products/jacket-1';
  const product = mapDatabaseProductToProduct({
    id: '55555555-5555-5555-5555-555555555555',
    name: 'Chore Jacket',
    slug: 'chore-jacket',
    price_ngn: 45000,
    image_url: `${base}/card.webp`,
    gallery: [
      `${base}/full.webp`,
      `${base}/detail.webp`,
      `${base}/card.webp`,
      `${base}/thumb.webp`,
    ],
  });

  assert.equal(
    getCardImageSrcSet(product),
    `${base}/thumb.webp 200w, ${base}/card.webp 400w, ${base}/detail.webp 800w`
  );

  const singleVariant = mapDatabaseProductToProduct({
    id: '66666666-6666-6666-6666-666666666666',
    name: 'Plain Item',
    slug: 'plain-item',
    price_ngn: 12000,
    image_url: 'https://cdn.example/single.webp',
  });
  assert.equal(getCardImageSrcSet(singleVariant), undefined);
});

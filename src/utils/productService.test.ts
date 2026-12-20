import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractStorageObjectPath,
  fetchProductBySlug,
  fetchStorefrontCategories,
  fetchStorefrontProducts,
  fetchStoreSettings,
  formatWhatsAppDisplay,
  getDistinctGalleryItems,
  getMaxOrderQuantity,
  mapDatabaseCategoryToItem,
  mapDatabaseProductToProduct,
  resolveWhatsAppDisplay,
} from './productService';

test('extractStorageObjectPath extracts bucket-relative object key cleanly', () => {
  const url =
    'https://amxzpbilefkejbpkivgx.supabase.co/storage/v1/object/public/product-images/products/womens-leather-tote-bag-123/card.webp?t=99';
  assert.equal(extractStorageObjectPath(url), 'products/womens-leather-tote-bag-123/card.webp');
  assert.equal(extractStorageObjectPath('/src/assets/images/sample.jpg'), null);
  assert.equal(extractStorageObjectPath(''), null);
});

test('mapDatabaseProductToProduct maps live schema columns to Product interface', () => {
  const mapped = mapDatabaseProductToProduct({
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Structured Leather Tote Bag',
    slug: 'structured-leather-tote-bag-123',
    reference: 'DEX-TOT-4421',
    category_id: '22222222-2222-2222-2222-222222222222',
    price_ngn: '95000',
    stock_quantity: 12,
    availability: 'In Stock',
    featured: true,
    description: 'Structured leather tote with interior zip pocket and detachable shoulder strap.',
    image_url: 'https://cdn.example/product-images/products/tote/card.webp',
    gallery: [
      'https://cdn.example/product-images/products/tote/full.webp',
      'https://cdn.example/product-images/products/tote/card.webp',
    ],
    specifications: { Material: 'Full-Grain Leather', Capacity: '12 Liters' },
    is_active: true,
    created_at: '2026-11-20T10:00:00Z',
    updated_at: '2026-11-21T12:00:00Z',
    categories: {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'Bags & Accessories',
      slug: 'bags-accessories',
    },
  });

  assert.equal(mapped.name, 'Structured Leather Tote Bag');
  assert.equal(mapped.priceNgn, 95000);
  assert.equal(mapped.stockQuantity, 12);
  assert.equal(mapped.category, 'Bags & Accessories');
  assert.equal(mapped.categorySlug, 'bags-accessories');
  assert.equal(mapped.image, 'https://cdn.example/product-images/products/tote/card.webp');
  assert.equal(mapped.gallery.length, 2);
  assert.equal(mapped.gallery[0].url, 'https://cdn.example/product-images/products/tote/full.webp');
  assert.deepEqual(mapped.specifications, [
    { label: 'Material', value: 'Full-Grain Leather' },
    { label: 'Capacity', value: '12 Liters' },
  ]);
  assert.equal(mapped.isSample, false);
  assert.equal(mapped.isActive, true);
  assert.equal(mapped.updatedAt, '2026-11-21T12:00:00Z');
});

test('mapDatabaseCategoryToItem normalizes DB category row cleanly', () => {
  const cat = mapDatabaseCategoryToItem({
    id: 'cat-1',
    name: 'Evening Clutches',
    slug: 'evening-clutches',
    image_url: 'https://cdn.example/product-images/categories/clutches.webp',
    is_active: true,
  });

  assert.equal(cat.name, 'Evening Clutches');
  assert.equal(cat.slug, 'evening-clutches');
  assert.equal(cat.image, 'https://cdn.example/product-images/categories/clutches.webp');
  assert.equal(cat.shortDescription, '');
  assert.equal(cat.editorialSummary, '');
  assert.deepEqual(cat.highlights, []);
  assert.equal(cat.isActive, true);
  assert.equal(cat.isSample, false);
});

test('mapDatabaseCategoryToItem preserves live descriptions and highlights without static seed fallback', () => {
  const cat = mapDatabaseCategoryToItem({
    id: 'cat-2',
    name: 'Bags & Accessories',
    slug: 'bags-accessories',
    short_description: 'Live short description',
    editorial_summary: 'Live editorial summary',
    highlights: ['Evening Weddings', 'Office Wear'],
    image_url: 'https://cdn.example/product-images/categories/bags.webp',
    is_active: true,
  });

  assert.equal(cat.shortDescription, 'Live short description');
  assert.equal(cat.editorialSummary, 'Live editorial summary');
  assert.deepEqual(cat.highlights, ['Evening Weddings', 'Office Wear']);

  const emptyCat = mapDatabaseCategoryToItem({
    id: 'cat-3',
    name: 'Bags & Accessories',
    slug: 'bags-accessories',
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
    name: 'Classic Canvas Satchel',
    slug: 'classic-canvas-satchel',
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

  const single = await fetchProductBySlug('womens-leather-tote-bag-123');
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
  const base = 'https://cdn.example/product-images/products/womens-leather-tote-1';
  const items = getDistinctGalleryItems(
    [
      { url: `${base}/card.webp`, caption: 'Primary photo' },
      { url: `${base}/thumb.webp`, caption: 'Primary thumb' },
      { url: `${base}/detail.webp`, caption: 'Primary detail' },
      { url: `${base}/full.webp`, caption: 'Primary full' },
      { url: 'https://cdn.example/product-images/products/womens-leather-tote-1-extra-1.webp?t=1', caption: 'Side angle' },
      { url: 'https://cdn.example/product-images/products/womens-leather-tote-1-extra-1.webp?t=2', caption: 'Duplicate query' },
      { url: 'https://cdn.example/product-images/products/womens-leather-tote-1-extra-2.webp', caption: 'Rear connector' },
    ],
    `${base}/card.webp`,
    "Women's Leather Tote"
  );

  assert.equal(items.length, 3);
  assert.equal(items[0].url, `${base}/full.webp`);
  assert.equal(
    items[0].srcSet,
    `${base}/thumb.webp 200w, ${base}/card.webp 400w, ${base}/detail.webp 800w, ${base}/full.webp 1200w`
  );
  assert.equal(items[1].url, 'https://cdn.example/product-images/products/womens-leather-tote-1-extra-1.webp?t=1');
  assert.equal(items[2].url, 'https://cdn.example/product-images/products/womens-leather-tote-1-extra-2.webp');

  const fallbackOnly = getDistinctGalleryItems([], `${base}/card.webp`, "Women's Leather Tote");
  assert.deepEqual(fallbackOnly, [{ url: `${base}/card.webp`, caption: "Women's Leather Tote" }]);
});

test('getMaxOrderQuantity caps In Stock products to live stockQuantity and allows up to 99 otherwise', () => {
  const baseProduct = mapDatabaseProductToProduct({
    id: '44444444-4444-4444-4444-444444444444',
    name: 'Canvas Satchel',
    slug: 'canvas-satchel',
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

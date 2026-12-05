import {
  getSupabaseClient,
  isSupabaseConfigured,
  publicSupabaseGet,
} from '../lib/supabaseConfig';
import {
  STORE_CONFIG,
  type Product,
  type CategoryItem,
  type StoreConfig,
  type AvailabilityStatus,
  type CategoryName,
  type CategorySlug,
} from '../data/storeData';

const inflightStorefrontRequests = new Map<string, Promise<unknown>>();

function deduplicateRequest<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const existing = inflightStorefrontRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = factory().finally(() => {
    inflightStorefrontRequests.delete(key);
  });
  inflightStorefrontRequests.set(key, promise);
  return promise;
}

export interface DatabaseProductRow {
  id: string;
  name: string;
  slug: string;
  reference?: string | null;
  category_id?: string | null;
  price_ngn: number | string;
  stock_quantity?: number | null;
  stock?: number | null;
  availability?: string | null;
  featured?: boolean | null;
  short_description?: string | null;
  description?: string | null;
  image_url?: string | null;
  gallery?: string[] | { url: string; caption?: string }[] | null;
  specifications?: Record<string, any> | { label: string; value: string }[] | null;
  is_active?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
  categories?: {
    id?: string;
    name?: string;
    slug?: string;
  } | null;
}

export interface DatabaseCategoryRow {
  id: string;
  name: string;
  slug: string;
  short_description?: string | null;
  editorial_summary?: string | null;
  highlights?: string[] | null;
  image_url?: string | null;
  is_active?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/**
 * Formats a digits-only phone number into a clean international display string.
 */
export function formatWhatsAppDisplay(phoneDigits: string): string {
  const clean = phoneDigits.replace(/[^0-9]/g, '');
  if (!clean) return '';
  if (clean.startsWith('234') && clean.length === 13) {
    return `+234 ${clean.slice(3, 6)} ${clean.slice(6, 9)} ${clean.slice(9, 13)}`;
  }
  return `+${clean}`;
}

/**
 * Resolves the customer-facing WhatsApp display string so stale placeholder strings
 * never mask a real saved WhatsApp business number.
 */
export function resolveWhatsAppDisplay(
  rawDisplay: string | null | undefined,
  cleanNumber: string,
  fallbackDisplay: string
): string {
  const trimmedDisplay = (rawDisplay || '').trim();
  const cleanDigits = cleanNumber.replace(/[^0-9]/g, '');
  const displayDigits = trimmedDisplay.replace(/[^0-9]/g, '');
  const looksPlaceholder = /configurable|placeholder/i.test(trimmedDisplay);
  const isPlaceholderDigits =
    !cleanDigits || /^2340+$/.test(cleanDigits) || /^0+$/.test(cleanDigits);

  if (
    trimmedDisplay &&
    !looksPlaceholder &&
    (isPlaceholderDigits || displayDigits.includes(cleanDigits))
  ) {
    return trimmedDisplay;
  }

  if (!isPlaceholderDigits) {
    return formatWhatsAppDisplay(cleanDigits);
  }

  return fallbackDisplay;
}

/**
 * Extracts Supabase Storage object path inside `product-images` from a full public URL.
 */
export function extractStorageObjectPath(publicUrl: string): string | null {
  if (!publicUrl || !publicUrl.includes('/product-images/')) return null;
  const parts = publicUrl.split('/product-images/');
  if (parts.length < 2) return null;
  return decodeURIComponent(parts[1].split('?')[0]);
}

/**
 * Maps a raw database category row to the storefront CategoryItem shape using live DB fields only.
 */
export function mapDatabaseCategoryToItem(row: DatabaseCategoryRow): CategoryItem {
  const highlights = Array.isArray(row.highlights)
    ? row.highlights.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  return {
    id: row.id,
    slug: row.slug as CategorySlug,
    name: row.name as CategoryName,
    shortDescription: (row.short_description ?? '').trim(),
    editorialSummary: (row.editorial_summary ?? '').trim(),
    image: (row.image_url ?? '').trim(),
    highlights,
    isActive: row.is_active !== false,
    isSample: false,
  };
}

/**
 * Maps a raw database product row from Supabase to the application's Product interface.
 */
export function mapDatabaseProductToProduct(
  row: DatabaseProductRow,
  categoriesList?: { id: string; name: string; slug: string }[]
): Product {
  let catName: CategoryName = 'Other Products';
  let catSlug: CategorySlug = 'other-products';

  if (row.categories?.name) {
    catName = row.categories.name;
    catSlug = row.categories.slug || 'other-products';
  } else if (row.category_id && categoriesList) {
    const found = categoriesList.find((c) => c.id === row.category_id);
    if (found) {
      catName = found.name;
      catSlug = found.slug;
    }
  }

  const primaryImage =
    row.image_url ||
    (Array.isArray(row.gallery) && row.gallery.length > 0
      ? typeof row.gallery[0] === 'string'
        ? row.gallery[0]
        : (row.gallery[0] as any)?.url
      : '') ||
    '';

  const rawGallery = Array.isArray(row.gallery) ? row.gallery : [];
  const gallery: { url: string; caption: string }[] =
    rawGallery.length > 0
      ? rawGallery
          .map((item, idx) => {
            if (typeof item === 'string') {
              return { url: item, caption: `${row.name} view ${idx + 1}` };
            }
            if (item && typeof item === 'object' && 'url' in item) {
              return {
                url: String((item as any).url || ''),
                caption: String((item as any).caption || `${row.name} view ${idx + 1}`),
              };
            }
            return null;
          })
          .filter((item): item is { url: string; caption: string } => Boolean(item && item.url))
      : primaryImage
      ? [{ url: primaryImage, caption: row.name }]
      : [];

  let specs: { label: string; value: string }[] = [];
  if (Array.isArray(row.specifications)) {
    specs = row.specifications.filter((s) => s && s.label && s.value);
  } else if (row.specifications && typeof row.specifications === 'object') {
    specs = Object.entries(row.specifications).map(([label, value]) => ({
      label,
      value: String(value ?? ''),
    }));
  }

  const stock =
    typeof row.stock_quantity === 'number'
      ? row.stock_quantity
      : typeof row.stock === 'number'
      ? row.stock
      : 0;
  const rawAvailability = row.availability || (stock > 0 ? 'In Stock' : 'Out of Stock');
  const validAvailability: AvailabilityStatus =
    rawAvailability === 'In Stock' ||
    rawAvailability === 'Available on Order' ||
    rawAvailability === 'Out of Stock'
      ? rawAvailability
      : stock > 0
      ? 'In Stock'
      : 'Out of Stock';

  return {
    id: row.id,
    slug: row.slug,
    reference: row.reference || `DEX-PRD-${row.id.slice(0, 4).toUpperCase()}`,
    name: row.name,
    category: catName,
    categorySlug: catSlug,
    categoryId: row.category_id ?? row.categories?.id ?? null,
    priceNgn: Number(row.price_ngn) || 0,
    stockQuantity: stock,
    availability: validAvailability,
    featured: Boolean(row.featured),
    recentlyAdded: true,
    isActive: row.is_active !== false,
    isSample: false,
    createdAtOrder: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
    updatedAt: row.updated_at ?? null,
    shortDescription: row.short_description?.trim() || row.description?.slice(0, 120) || '',
    description: row.description || '',
    image: primaryImage,
    gallery,
    specifications: specs,
  };
}

/**
 * Fetches active storefront categories from Supabase (no hardcoded fallback data).
 */
export async function fetchStorefrontCategories(): Promise<{
  categories: CategoryItem[];
  hasLiveCategories: boolean;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { categories: [], hasLiveCategories: false };
  }

  return deduplicateRequest('storefront:categories', async () => {
    try {
      const { data, error } = await publicSupabaseGet<DatabaseCategoryRow[]>(
        'categories?select=*&is_active=eq.true&order=name.asc'
      );

      if (error) {
        console.warn('Could not load categories from Supabase:', error);
        return { categories: [], hasLiveCategories: false, error };
      }

      if (data && data.length > 0) {
        return {
          categories: data.map(mapDatabaseCategoryToItem),
          hasLiveCategories: true,
        };
      }

      return { categories: [], hasLiveCategories: false };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not load categories';
      console.warn('Could not load categories from Supabase:', message);
      return { categories: [], hasLiveCategories: false, error: message };
    }
  });
}

/**
 * Fetches active storefront products from Supabase along with any query error state.
 */
export async function fetchStorefrontProductsWithStatus(): Promise<{
  products: Product[];
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { products: [] };
  }

  return deduplicateRequest('storefront:products', async () => {
    try {
      const { data: dbRows, error } = await publicSupabaseGet<DatabaseProductRow[]>(
        'products?select=*%2Ccategories%28id%2Cname%2Cslug%29&is_active=eq.true&order=created_at.desc'
      );

      if (error) {
        console.warn('Could not retrieve products from Supabase:', error);
        return { products: [], error };
      }

      return {
        products: (dbRows || []).map((row) => mapDatabaseProductToProduct(row)),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not retrieve products';
      console.warn('Could not retrieve products from Supabase:', message);
      return { products: [], error: message };
    }
  });
}

/**
 * Fetches active storefront products from Supabase (returns [] when empty or unconfigured).
 */
export async function fetchStorefrontProducts(): Promise<Product[]> {
  const { products } = await fetchStorefrontProductsWithStatus();
  return products;
}

/**
 * Fetches a single product by slug or UUID for detail view or admin edit view.
 * When `includeDrafts` is true (admin edit view), uses the authenticated Supabase client.
 */
export async function fetchProductBySlug(
  slugOrId: string,
  includeDrafts = false
): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);

  return deduplicateRequest(`product:${includeDrafts ? 'admin' : 'public'}:${slugOrId}`, async () => {
    try {
      if (includeDrafts) {
        const supabase = await getSupabaseClient();
        const query = supabase.from('products').select('*, categories(id, name, slug)');
        const { data, error } = isUuid
          ? await query.eq('id', slugOrId).maybeSingle()
          : await query.eq('slug', slugOrId).maybeSingle();

        if (!error && data) {
          return mapDatabaseProductToProduct(data);
        }
        return null;
      }

      const col = isUuid ? 'id' : 'slug';
      const { data, error } = await publicSupabaseGet<DatabaseProductRow[]>(
        `products?select=*%2Ccategories%28id%2Cname%2Cslug%29&${col}=eq.${encodeURIComponent(
          slugOrId
        )}&is_active=eq.true&limit=1`
      );

      if (!error && Array.isArray(data) && data.length > 0) {
        return mapDatabaseProductToProduct(data[0]);
      }
    } catch (err) {
      console.warn(`Error fetching product "${slugOrId}" from Supabase:`, err);
    }

    return null;
  });
}

/**
 * Fetches real products from Supabase for the Admin panel (including unpublished drafts).
 * Returns live database rows directly without masking an empty DB behind fake mock items.
 */
export async function fetchAdminProductsList(): Promise<{
  liveProducts: Product[];
  allProducts: Product[];
  error?: string;
}> {
  try {
    const supabase = await getSupabaseClient();
    const { data: dbRows, error } = await supabase
      .from('products')
      .select('*, categories(id, name, slug)')
      .order('created_at', { ascending: false });

    if (error) {
      return {
        liveProducts: [],
        allProducts: [],
        error: error.message,
      };
    }

    const live = (dbRows || []).map((row) => mapDatabaseProductToProduct(row));
    return {
      liveProducts: live,
      allProducts: live,
    };
  } catch (err) {
    return {
      liveProducts: [],
      allProducts: [],
      error: err instanceof Error ? err.message : 'Network error fetching products',
    };
  }
}

/**
 * Updates product fields with optional optimistic concurrency guard on `updated_at`.
 * Rejects stale overwrites cleanly if another session modified or deleted the row.
 */
export async function updateProductRecord(
  productId: string,
  updates: Partial<{
    name: string;
    slug: string;
    reference: string;
    category_id: string;
    price_ngn: number;
    stock_quantity: number;
    availability: string;
    featured: boolean;
    description: string | null;
    image_url: string | null;
    gallery: string[];
    specifications: Record<string, any> | { label: string; value: string }[];
    is_active: boolean;
  }>,
  expectedUpdatedAt?: string | null
): Promise<{ success: boolean; conflict?: boolean; updatedAt?: string; error?: string }> {
  try {
    const supabase = await getSupabaseClient();
    const nextUpdatedAt = new Date().toISOString();
    let query = supabase
      .from('products')
      .update({
        ...updates,
        updated_at: nextUpdatedAt,
      })
      .eq('id', productId);

    if (expectedUpdatedAt) {
      query = query.eq('updated_at', expectedUpdatedAt);
    }

    const { data, error } = await query.select('id, updated_at');

    if (error) {
      if (error.code === '23505') {
        return {
          success: false,
          error: 'A product with that reference or slug already exists. Use a unique reference code.',
        };
      }
      if (error.code === '23502' || error.code === '23503') {
        return {
          success: false,
          error: 'Every product must belong to a valid category.',
        };
      }
      return { success: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return {
        success: false,
        conflict: true,
        error:
          'This product was modified or deleted in another session. Please refresh to get the latest state.',
      };
    }

    return {
      success: true,
      updatedAt: data[0].updated_at ?? nextUpdatedAt,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to update product',
    };
  }
}

/**
 * Deletes a product from Supabase and cleans up its uploaded storage variants.
 */
export async function deleteProductRecord(
  productId: string,
  imageUrlsToCleanup: string[] = []
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)
      .select('id');

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return {
        success: false,
        error: 'Product not found or already deleted.',
      };
    }

    const storagePaths = Array.from(
      new Set(
        imageUrlsToCleanup
          .map(extractStorageObjectPath)
          .filter((p): p is string => Boolean(p))
      )
    );

    if (storagePaths.length > 0) {
      await supabase.storage.from('product-images').remove(storagePaths);
    }

    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown deletion error';
    return { success: false, error: msg };
  }
}

/**
 * Fetches singleton store settings from Supabase with fallback to STORE_CONFIG.
 */
export async function fetchStoreSettings(): Promise<{
  config: StoreConfig;
  rowId: boolean | string | null;
  updatedAt: string | null;
  isLive: boolean;
}> {
  const cleanDefaultConfig: StoreConfig = {
    ...STORE_CONFIG,
    whatsappDisplayPlaceholder: resolveWhatsAppDisplay(
      undefined,
      STORE_CONFIG.whatsappNumber,
      STORE_CONFIG.whatsappDisplayPlaceholder
    ),
    sampleInventoryNotice: '',
  };

  if (!isSupabaseConfigured()) {
    return {
      config: cleanDefaultConfig,
      rowId: null,
      updatedAt: null,
      isLive: false,
    };
  }

  return deduplicateRequest('storefront:settings', async () => {
    try {
      const { data: rows, error } = await publicSupabaseGet<any[]>(
        'store_settings?select=*&limit=1'
      );
      const data = Array.isArray(rows) ? rows[0] : null;

      if (!error && data) {
        const cleanNumber = String(data.whatsapp_number || STORE_CONFIG.whatsappNumber).replace(
          /[^0-9]/g,
          ''
        );
        const hoursText =
          typeof data.business_hours === 'string'
            ? data.business_hours
            : typeof data.business_hours === 'object' && data.business_hours !== null
            ? data.business_hours.display || data.business_hours.text || JSON.stringify(data.business_hours)
            : STORE_CONFIG.businessHoursPlaceholder;

        return {
          config: {
            brandName: data.brand_name || STORE_CONFIG.brandName,
            tagline: data.tagline || STORE_CONFIG.tagline,
            whatsappNumber: cleanNumber || STORE_CONFIG.whatsappNumber,
            whatsappDisplayPlaceholder: resolveWhatsAppDisplay(
              data.whatsapp_display,
              cleanNumber,
              STORE_CONFIG.whatsappDisplayPlaceholder
            ),
            emailPlaceholder: data.email || STORE_CONFIG.emailPlaceholder,
            addressPlaceholder: data.address || STORE_CONFIG.addressPlaceholder,
            businessHoursPlaceholder: hoursText || STORE_CONFIG.businessHoursPlaceholder,
            sampleInventoryNotice: '',
          },
          rowId: data.id ?? null,
          updatedAt: data.updated_at ?? null,
          isLive: true,
        };
      }
    } catch (err) {
      console.warn('Could not load store_settings from Supabase, using defaults:', err);
    }

    return {
      config: cleanDefaultConfig,
      rowId: null,
      updatedAt: null,
      isLive: false,
    };
  });
}

/**
 * Saves store settings into Supabase `store_settings` with optimistic concurrency check.
 */
export async function saveStoreSettingsRecord(
  payload: {
    brand_name: string;
    tagline: string;
    whatsapp_number: string;
    email: string;
    address: string;
    business_hours: string;
  },
  existingRowId: boolean | string | null,
  expectedUpdatedAt?: string | null
): Promise<{
  success: boolean;
  conflict?: boolean;
  rowId?: boolean | string;
  updatedAt?: string;
  error?: string;
}> {
  try {
    const supabase = await getSupabaseClient();
    const normalizedHours = { display: payload.business_hours };
    const cleanPhone = payload.whatsapp_number.replace(/[^0-9]/g, '');
    const formattedDisplay = formatWhatsAppDisplay(cleanPhone);
    const nextUpdatedAt = new Date().toISOString();

    if (existingRowId !== null) {
      let query = supabase
        .from('store_settings')
        .update({
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: normalizedHours,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        })
        .eq('id', existingRowId);

      if (expectedUpdatedAt) {
        query = query.eq('updated_at', expectedUpdatedAt);
      }

      const { data, error } = await query.select('id, updated_at');

      if (!error) {
        if (!data || data.length === 0) {
          return {
            success: false,
            conflict: true,
            error: 'Store settings were updated in another session. Please refresh before saving.',
          };
        }
        return {
          success: true,
          rowId: existingRowId,
          updatedAt: data[0].updated_at ?? nextUpdatedAt,
        };
      }

      // Retry with string business_hours if DB column uses text
      let retryQuery = supabase
        .from('store_settings')
        .update({
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: payload.business_hours as any,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        })
        .eq('id', existingRowId);

      if (expectedUpdatedAt) {
        retryQuery = retryQuery.eq('updated_at', expectedUpdatedAt);
      }

      const retry = await retryQuery.select('id, updated_at');
      if (!retry.error) {
        if (!retry.data || retry.data.length === 0) {
          return {
            success: false,
            conflict: true,
            error: 'Store settings were updated in another session. Please refresh before saving.',
          };
        }
        return {
          success: true,
          rowId: existingRowId,
          updatedAt: retry.data[0].updated_at ?? nextUpdatedAt,
        };
      }
      return { success: false, error: retry.error.message };
    }

    const initialAttempts: Array<{ row: Record<string, unknown>; useUpsert?: boolean }> = [
      {
        useUpsert: true,
        row: {
          id: true,
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: normalizedHours,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        },
      },
      {
        useUpsert: true,
        row: {
          id: true,
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: payload.business_hours,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        },
      },
      {
        useUpsert: true,
        row: {
          id: 'singleton',
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: normalizedHours,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        },
      },
      {
        useUpsert: true,
        row: {
          id: 'singleton',
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: payload.business_hours,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        },
      },
      {
        useUpsert: false,
        row: {
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          whatsapp_number: cleanPhone,
          whatsapp_display: formattedDisplay,
          email: payload.email,
          address: payload.address,
          business_hours: normalizedHours,
          sample_inventory_notice: '',
          updated_at: nextUpdatedAt,
        },
      },
    ];

    let lastError = 'Could not save store settings.';
    for (const attempt of initialAttempts) {
      const op = attempt.useUpsert
        ? supabase.from('store_settings').upsert(attempt.row)
        : supabase.from('store_settings').insert(attempt.row);

      const { data, error } = await op.select('id, updated_at').maybeSingle();
      if (!error) {
        return {
          success: true,
          rowId: data?.id ?? (attempt.row.id as boolean | string | undefined) ?? true,
          updatedAt: data?.updated_at ?? nextUpdatedAt,
        };
      }
      lastError = error.message;
    }

    return { success: false, error: lastError };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to save store settings',
    };
  }
}

/**
 * Safely and idempotently initializes `public.store_settings` with default store
 * metadata when the authenticated administrator logs into an empty database.
 * Never overwrites an existing settings row.
 */
export async function ensureStoreSettingsInitialized(): Promise<{
  created: boolean;
  alreadyExists?: boolean;
  error?: string;
}> {
  try {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase.from('store_settings').select('id').limit(1);
    if (error) {
      return { created: false, error: error.message };
    }
    if (data && data.length > 0) {
      return { created: false, alreadyExists: true };
    }

    const cleanEmail = STORE_CONFIG.emailPlaceholder.replace(/\s*\(Placeholder\)\s*$/i, '');
    const cleanAddress = STORE_CONFIG.addressPlaceholder.replace(/\s*\(Address Placeholder\)\s*$/i, '');

    const res = await saveStoreSettingsRecord(
      {
        brand_name: STORE_CONFIG.brandName,
        tagline: STORE_CONFIG.tagline,
        whatsapp_number: STORE_CONFIG.whatsappNumber,
        email: cleanEmail,
        address: cleanAddress,
        business_hours: STORE_CONFIG.businessHoursPlaceholder,
      },
      null
    );

    if (!res.success) {
      return { created: false, error: res.error };
    }
    return { created: true };
  } catch (err) {
    return {
      created: false,
      error: err instanceof Error ? err.message : 'Could not initialize store settings',
    };
  }
}

export interface DistinctGalleryItem {
  url: string;
  caption: string;
  srcSet?: string;
}

const VARIANT_ORDER: Record<string, { rank: number; width: number }> = {
  full: { rank: 4, width: 1200 },
  detail: { rank: 3, width: 800 },
  card: { rank: 2, width: 400 },
  thumb: { rank: 1, width: 200 },
};

const VARIANT_URL_PATTERN = /^(.*)\/(full|detail|card|thumb)\.(webp|jpe?g|png)(\?.*)?$/i;

function normalizeGalleryUrlKey(url: string): string {
  return url.trim().split('?')[0];
}

/**
 * Deduplicates responsive variants (full/detail/card/thumb) belonging to the same
 * uploaded photo into one distinct slide with a responsive `srcSet`, while keeping
 * separate gallery photos as individual slides.
 */
export function getDistinctGalleryItems(
  gallery: Array<{ url: string; caption?: string } | string> | undefined,
  fallbackImage: string,
  productName: string
): DistinctGalleryItem[] {
  const rawItems = Array.isArray(gallery) ? gallery : [];
  const entries: Array<
    | { kind: 'group'; key: string }
    | { kind: 'single'; key: string; url: string; caption: string }
  > = [];

  const groups = new Map<
    string,
    {
      caption: string;
      variants: Map<string, { url: string; rank: number; width: number }>;
    }
  >();
  const singleKeys = new Set<string>();

  rawItems.forEach((raw, idx) => {
    const url = (typeof raw === 'string' ? raw : raw?.url || '').trim();
    if (!url) return;
    const caption =
      (typeof raw === 'object' && raw?.caption ? raw.caption : '') ||
      `${productName} view ${idx + 1}`;

    const match = url.match(VARIANT_URL_PATTERN);
    if (match) {
      const basePath = match[1];
      const variantName = match[2].toLowerCase();
      const spec = VARIANT_ORDER[variantName];
      if (!groups.has(basePath)) {
        groups.set(basePath, { caption, variants: new Map() });
        entries.push({ kind: 'group', key: basePath });
      }
      const group = groups.get(basePath)!;
      if (!group.variants.has(variantName)) {
        group.variants.set(variantName, { url, rank: spec.rank, width: spec.width });
      }
    } else {
      const normalized = normalizeGalleryUrlKey(url);
      if (!singleKeys.has(normalized)) {
        singleKeys.add(normalized);
        entries.push({ kind: 'single', key: normalized, url, caption });
      }
    }
  });

  const result: DistinctGalleryItem[] = [];
  for (const entry of entries) {
    if (entry.kind === 'single') {
      result.push({ url: entry.url, caption: entry.caption });
    } else {
      const group = groups.get(entry.key)!;
      const sorted = Array.from(group.variants.values()).sort((a, b) => b.rank - a.rank);
      const best = sorted[0];
      if (!best) continue;
      const srcSet =
        sorted.length > 1
          ? [...sorted]
              .sort((a, b) => a.width - b.width)
              .map((v) => `${v.url} ${v.width}w`)
              .join(', ')
          : undefined;
      result.push({ url: best.url, caption: group.caption, srcSet });
    }
  }

  if (result.length === 0 && fallbackImage.trim()) {
    return [{ url: fallbackImage.trim(), caption: productName }];
  }

  return result;
}

/**
 * Extracts a responsive `srcSet` string (thumb 200w / card 400w / detail 800w)
 * for card and grid thumbnails from a product's stored WebP variant URLs.
 */
export function getCardImageSrcSet(product: Pick<Product, 'gallery' | 'image'>): string | undefined {
  const candidates: Array<{ url: string; width: number }> = [];
  const seen = new Set<number>();

  for (const item of product.gallery || []) {
    const url = (item?.url || '').trim();
    if (!url) continue;
    const match = url.match(VARIANT_URL_PATTERN);
    if (!match) continue;
    const variant = match[2].toLowerCase();
    if (variant === 'thumb' || variant === 'card' || variant === 'detail') {
      const w = VARIANT_ORDER[variant]?.width;
      if (w && !seen.has(w)) {
        seen.add(w);
        candidates.push({ url, width: w });
      }
    }
  }

  if (candidates.length < 2) return undefined;
  candidates.sort((a, b) => a.width - b.width);
  return candidates.map((c) => `${c.url} ${c.width}w`).join(', ');
}

/**
 * Caps selectable order quantity to live stock when a product is actively In Stock.
 */
export function getMaxOrderQuantity(product: Product): number {
  if (
    product.availability === 'In Stock' &&
    typeof product.stockQuantity === 'number' &&
    product.stockQuantity > 0
  ) {
    return Math.min(99, product.stockQuantity);
  }
  return 99;
}

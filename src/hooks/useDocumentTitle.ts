import { useEffect } from 'react';

const DEFAULT_SUFFIX = 'Clothing, Shoes, Bags & Accessories';

/**
 * Sets the browser tab title per page/product using the live store brand name.
 */
export function useDocumentTitle(title: string, brandName = 'DEX STORES'): void {
  useEffect(() => {
    const brand = brandName.trim() || 'DEX STORES';
    const cleanTitle = title.trim();
    document.title = cleanTitle ? `${cleanTitle} — ${brand}` : `${brand} — ${DEFAULT_SUFFIX}`;
  }, [title, brandName]);
}

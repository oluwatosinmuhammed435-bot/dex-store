/**
 * DEX STORES — Typography Scale
 *
 * Centralised typography tokens. Font families mirror index.css
 * (Plus Jakarta Sans for body, Manrope for display). These are exported
 * as Tailwind-compatible class strings so they can be composed directly
 * in JSX without duplicating arbitrary font-size/leading values.
 */

// ---------------------------------------------------------------------------
// Font families
// ---------------------------------------------------------------------------

export const dexFont = {
  body: 'font-sans',            // Plus Jakarta Sans, system fallbacks
  display: 'font-display',      // Manrope, Plus Jakarta Sans fallback
  mono: 'font-mono-num',        // JetBrains Mono with tabular nums
} as const;

// ---------------------------------------------------------------------------
// Text styles — Tailwind class strings
// ---------------------------------------------------------------------------

export const dexText = {
  // Display / hero headings
  displayHero:
    'text-clamp-display font-extrabold tracking-tight text-[#17231C]',

  // Section headings
  heading1: 'text-2xl sm:text-3xl font-extrabold tracking-tight text-[#17231C]',
  heading2: 'text-xl sm:text-2xl font-bold tracking-tight text-[#17231C]',
  heading3: 'text-lg sm:text-xl font-semibold text-[#17231C]',

  // Body
  body: 'text-sm sm:text-base text-[#17231C] leading-relaxed',
  bodySm: 'text-xs sm:text-sm text-[#17231C] leading-relaxed',

  // Labels / captions
  label: 'text-xs font-semibold uppercase tracking-wider text-[#5C6B62]',
  caption: 'text-xs text-[#5C6B62]',
  captionMuted: 'text-[11px] text-[#7B8A80]',

  // Prices (tabular numerals for alignment)
  price: 'font-bold font-mono-num text-[#0E3021]',
  priceSm: 'text-sm font-bold font-mono-num text-[#0E3021]',
  priceLg: 'text-xl font-extrabold font-mono-num text-[#0E3021]',
  priceXl: 'text-2xl sm:text-3xl font-extrabold font-mono-num text-[#0E3021]',

  // Brand-coloured text
  brand: 'text-[#123D2A] font-semibold',
  brandSm: 'text-[10px] sm:text-[11px] font-bold text-[#176B45]',
} as const;

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

export const lineClamp = (lines: number): string =>
  `line-clamp-${lines}`;

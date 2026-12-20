/**
 * DEX STORES — Design Tokens
 *
 * Single source of truth for the premium fashion-commerce design system.
 * All values mirror the CSS custom properties defined in src/index.css so
 * JavaScript and CSS stay in sync. Import these in components instead of
 * hardcoding arbitrary hex values or magic numbers.
 */

// ---------------------------------------------------------------------------
// Colours — mapped to existing --dex-* CSS custom properties
// ---------------------------------------------------------------------------

export const dexColors = {
  // Brand greens (fashion palette)
  deep: 'var(--dex-deep)',        // #0E3021 — deepest brand green
  forest: 'var(--dex-forest)',    // #123D2A — dark forest green
  brand: 'var(--dex-brand)',      // #176B45 — primary brand green
  fresh: 'var(--dex-fresh)',      // #279B62 — accent green
  sage: 'var(--dex-sage)',        // #B8DCC5 — muted sage
  mint: 'var(--dex-mint)',        // #D9F0E2 — pale mint
  pale: 'var(--dex-pale)',        // #EAF5EE — very pale green tint

  // Surfaces
  white: 'var(--dex-white)',      // #FFFFFF
  offwhite: 'var(--dex-offwhite)',// #F7FAF8
  surfaceMuted: 'var(--dex-surface-muted)', // #F2F6F3

  // Borders
  border: 'var(--dex-border)',           // #E2EAE5
  borderStrong: 'var(--dex-border-strong)', // #C7D8CD

  // Typography
  textPrimary: 'var(--dex-text-primary)',   // #17231C
  textSecondary: 'var(--dex-text-secondary)', // #5C6B62
  textMuted: 'var(--dex-text-muted)',       // #7B8A80
} as const;

// ---------------------------------------------------------------------------
// Border radius — added to index.css
// ---------------------------------------------------------------------------

export const dexRadius = {
  sm: 'var(--dex-radius-sm)',      // 6px
  md: 'var(--dex-radius-md)',      // 12px
  lg: 'var(--dex-radius-lg)',      // 16px
  xl: 'var(--dex-radius-xl)',      // 20px
  full: 'var(--dex-radius-full)',  // 9999px
} as const;

// ---------------------------------------------------------------------------
// Elevation / shadows — mapped to existing --dex-shadow-* properties
// ---------------------------------------------------------------------------

export const dexShadow = {
  card: 'var(--dex-shadow-card)',        // subtle card elevation
  hover: 'var(--dex-shadow-hover)',      // lifted hover state
  sheet: 'var(--dex-shadow-sheet)',      // drawer / modal sheet
  xs: 'var(--dex-shadow-xs)',            // minimal elevation (added)
  sm: 'var(--dex-shadow-sm)',            // small elevation (added)
} as const;

// ---------------------------------------------------------------------------
// Transitions — GPU-friendly, prefer transform + opacity
// ---------------------------------------------------------------------------

export const dexTransition = {
  fast: 'var(--dex-transition-fast)',    // 140ms ease-out
  base: 'var(--dex-transition-base)',    // 200ms ease-out
  slow: 'var(--dex-transition-slow)',    // 300ms ease-out
  spring: 'var(--dex-transition-spring)',// spring-based (Motion)
} as const;

// ---------------------------------------------------------------------------
// Z-index stack — avoids magic numbers across components
// ---------------------------------------------------------------------------

export const dexZIndex = {
  dropdown: 'var(--dex-z-dropdown)',   // 100
  sticky: 'var(--dex-z-sticky)',       // 200
  drawer: 'var(--dex-z-drawer)',       // 300
  modal: 'var(--dex-z-modal)',         // 400
  toast: 'var(--dex-z-toast)',         // 500
} as const;

// ---------------------------------------------------------------------------
// Touch target — from CSS --target-size (24px fine, 44px coarse)
// ---------------------------------------------------------------------------

export const dexTouch = {
  size: 'var(--target-size)',
} as const;

// ---------------------------------------------------------------------------
// Breakpoints — semantic aliases for existing Tailwind breakpoints
// ---------------------------------------------------------------------------

export const dexBreakpoint = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
} as const;

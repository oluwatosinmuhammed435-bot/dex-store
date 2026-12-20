/**
 * DEX STORES — Motion System
 *
 * Shared Motion (framer-motion / motion-react) variants used across the
 * application for route transitions, entrance animations, press feedback,
 * drawer slides, and staggered lists. All variants honour
 * prefers-reduced-motion via the root MotionConfig (reducedMotion="user").
 *
 * Animations prefer transform + opacity only — never layout-thrashing
 * properties like width, height, margin, or top/left — to stay GPU-friendly
 * on low-end Android devices.
 */

// Motion variant objects are plain config objects; typing them as
// Record<string, any> avoids the restrictive Variant union type while
// remaining fully compatible with the motion `variants` prop.
type MotionVariant = Record<string, any>;

// ---------------------------------------------------------------------------
// Reduced-motion guard
// ---------------------------------------------------------------------------

/**
 * Returns a still variant when prefers-reduced-motion is active.
 * Use this as the base for any interactive animation.
 */
export const reducedMotion = {
  // No animation when the user has requested reduced motion
  enter: { opacity: 1 },
  exit: { opacity: 0 },
  press: { scale: 1 },
} as const;

// ---------------------------------------------------------------------------
// Page / route transitions
// ---------------------------------------------------------------------------

/**
 * Subtle crossfade with a slight upward drift for route changes.
 * Fast and intentional — never theatrical.
 */
export const routeTransition: MotionVariant = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.16, ease: 'easeOut' },
};

/**
 * Slower variant for full-page layout shells (layout wrappers).
 */
export const shellTransition: MotionVariant = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
};

// ---------------------------------------------------------------------------
// Entrance animations
// ---------------------------------------------------------------------------

/**
 * Fade up from below — used for section content entering the viewport.
 */
export const fadeInUp: MotionVariant = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
};

/**
 * Staggered children container — used for product grids and stat cards.
 */
export const staggerContainer: MotionVariant = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
};

export const staggerItem: MotionVariant = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
  },
};

// ---------------------------------------------------------------------------
// Press / touch feedback
// ---------------------------------------------------------------------------

/**
 * Subtle scale press for buttons and touch targets.
 * Paired with the .dex-press CSS class in index.css.
 */
export const pressFeedback: MotionVariant = {
  initial: { scale: 1 },
  whileTap: { scale: 0.97 },
  transition: { duration: 0.14, ease: 'easeOut' },
};

// ---------------------------------------------------------------------------
// Drawers and side panels
// ---------------------------------------------------------------------------

/**
 * Slide in from the right — used for the cart drawer and admin sidebar.
 */
export const drawerSlide: MotionVariant = {
  initial: { x: '100%' },
  animate: { x: 0 },
  exit: { x: '100%' },
  transition: { type: 'spring', stiffness: 380, damping: 36 },
};

/**
 * Backdrop fade for drawers and modals.
 */
export const backdropFade: MotionVariant = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
};

// ---------------------------------------------------------------------------
// Bottom navigation active-state pill
// ---------------------------------------------------------------------------

export const bottomNavPill: MotionVariant = {
  initial: { scaleX: 0 },
  animate: { scaleX: 1 },
  exit: { scaleX: 0 },
  transition: { type: 'spring', stiffness: 460, damping: 34 },
};

// ---------------------------------------------------------------------------
// Skeleton → content crossfade
// ---------------------------------------------------------------------------

export const skeletonFade: MotionVariant = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.18, ease: 'easeOut' },
};

// ---------------------------------------------------------------------------
// Quick view / bottom sheet
// ---------------------------------------------------------------------------

/**
 * Slide up from the bottom — used for quick view modals on mobile.
 */
export const sheetSlideUp: MotionVariant = {
  initial: { y: '100%' },
  animate: { y: 0 },
  exit: { y: '100%' },
  transition: { type: 'spring', stiffness: 400, damping: 32 },
};

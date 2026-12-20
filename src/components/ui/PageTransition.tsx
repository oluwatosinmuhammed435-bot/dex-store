import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { shellTransition, fadeInUp } from '../../design-system/motion';

/**
 * Route-level page transition wrapper for React Router DOM 7.
 *
 * Wraps <Outlet /> in StoreLayout/AdminLayout to provide smooth crossfade
 * transitions between routes without breaking navigation, scroll behaviour,
 * or the existing scroll-to-top logic in StoreLayout.
 *
 * Respects prefers-reduced-motion via the root MotionConfig.
 */
export interface PageTransitionProps {
  children: React.ReactNode;
  location: { pathname: string };
  variant?: 'shell' | 'fade';
}

/**
 * Extracts a stable key from the location so AnimatePresence knows when
 * to mount/unmount the outgoing/incoming route element.
 *
 * Only keys on pathname (not search params) so that filter/sort/query
 * changes do not remount page components or lose component state.
 */
function getTransitionKey(location: { pathname: string }): string {
  return location.pathname;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  location,
  variant = 'shell',
}) => {
  const variants = variant === 'fade' ? fadeInUp : shellTransition;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={getTransitionKey(location)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        variants={variants}
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

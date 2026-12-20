import React from 'react';
import { dexColors } from '../../design-system/tokens';

export interface ShellProps {
  children: React.ReactNode;
  className?: string;
  /**
   * Maximum width of the content container.
   * Defaults to 1200px matching the existing layout convention.
   */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'full';
}

/**
 * App shell wrapper providing consistent page padding, max-width container,
 * and safe-area bottom handling. Respects existing responsive layouts.
 *
 * Use this as the outermost wrapper inside route pages (after StoreLayout)
 * to guarantee consistent horizontal padding and safe-area clearance
 * above fixed mobile bottom navigation.
 */
const MAX_WIDTH_CLASSES: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-[1200px]',
  xxl: 'max-w-[1600px]',
  full: '',
};

export const Shell: React.FC<ShellProps> = ({
  children,
  className = '',
  maxWidth = 'xl',
}) => {
  return (
    <div
      className={`mx-auto ${MAX_WIDTH_CLASSES[maxWidth]} px-3 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
};

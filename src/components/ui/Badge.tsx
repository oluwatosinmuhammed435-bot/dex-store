import React from 'react';
import { dexColors, dexRadius } from '../../design-system/tokens';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'brand';

export interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, { container: string; dot: string }> = {
  success: {
    container: 'bg-[var(--dex-pale)] text-[var(--dex-forest)] border-[var(--dex-sage)]',
    dot: 'bg-[var(--dex-fresh)]',
  },
  warning: {
    container: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  danger: {
    container: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-500',
  },
  neutral: {
    container: 'bg-[var(--dex-surface-muted)] text-[var(--dex-text-secondary)] border-[var(--dex-border)]',
    dot: 'bg-[var(--dex-text-muted)]',
  },
  brand: {
    container: 'bg-[var(--dex-mint)] text-[var(--dex-deep)] border-[var(--dex-border-strong)]',
    dot: 'bg-[var(--dex-brand)]',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  dot = false,
  children,
  className = '',
}) => {
  const styles = VARIANT_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--dex-radius-full)] text-[11px] font-semibold border whitespace-nowrap ${styles.container} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-[var(--dex-radius-full)] shrink-0 ${styles.dot}`} aria-hidden="true" />}
      {children}
    </span>
  );
};

export function getAvailabilityBadgeVariant(availability: string): BadgeVariant {
  if (availability === 'In Stock') return 'success';
  if (availability === 'Available on Order') return 'warning';
  return 'danger';
}

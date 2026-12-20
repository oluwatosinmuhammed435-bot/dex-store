import React from 'react';
import { dexColors, dexRadius, dexShadow } from '../../design-system/tokens';

export interface CardProps {
  children: React.ReactNode;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  elevation?: 'none' | 'xs' | 'sm' | 'card';
}

const PADDING_MAP: Record<string, string> = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

const ELEVATION_MAP: Record<string, string> = {
  none: '',
  xs: 'shadow-xs',
  sm: 'shadow-sm',
  card: `shadow-sm border border-[var(--dex-border)]`,
};

export const Card: React.FC<CardProps> = ({
  children,
  interactive = false,
  padding = 'md',
  className = '',
  elevation = 'card',
}) => {
  return (
    <div
      className={`bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[var(--dex-radius-lg)] ${ELEVATION_MAP[elevation]} ${interactive ? 'dex-card-interactive' : ''} ${PADDING_MAP[padding]} ${className}`}
    >
      {children}
    </div>
  );
};

import React from 'react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  eyebrow?: string;
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  variant?: 'default' | 'error';
  compact?: boolean;
  className?: string;
}

/**
 * Architectural Empty & Error State Surface for DEX STORES.
 * Ensures zero-item, filtered-empty, error, and 404 views stay purposeful and balanced.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  variant = 'default',
  compact = false,
  className = '',
}) => {
  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : undefined}
      className={`relative overflow-hidden rounded-2xl border bg-[#FFFFFF] text-center dex-surface-elevated ${
        isError ? 'border-red-200' : 'border-[#E2EAE5]'
      } ${compact ? 'px-5 py-8 sm:px-8 sm:py-10' : 'px-6 py-12 sm:px-10 sm:py-14'} ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-60 ${
          isError ? '' : 'dex-hero-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]'
        }`}
      />

      <div className="relative mx-auto max-w-md space-y-4">
        {icon && (
          <div
            className={`mx-auto w-12 h-12 rounded-2xl border flex items-center justify-center shadow-2xs ${
              isError
                ? 'bg-red-50 border-red-200 text-red-600'
                : 'bg-[#EAF5EE] border-[#C6E5D2] text-[#176B45]'
            }`}
          >
            {icon}
          </div>
        )}

        <div className="space-y-1.5">
          {eyebrow && (
            <p
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isError ? 'text-red-700' : 'text-[#176B45]'
              }`}
            >
              {eyebrow}
            </p>
          )}
          <h2 className="text-lg sm:text-xl font-extrabold text-[#17231C] tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C6B62] leading-relaxed">
            {description}
          </p>
        </div>

        {(primaryAction || secondaryAction) && (
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            {primaryAction}
            {secondaryAction}
          </div>
        )}
      </div>
    </div>
  );
};

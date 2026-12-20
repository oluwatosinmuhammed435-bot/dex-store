import React from 'react';
import { Loader2 } from 'lucide-react';
import { dexColors, dexRadius, dexTransition } from '../../design-system/tokens';

export type ButtonVariant = 'primary' | 'soft' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--dex-brand)] text-[var(--dex-white)] hover:bg-[var(--dex-forest)] border border-transparent shadow-xs',
  soft:
    'bg-[var(--dex-pale)] text-[var(--dex-forest)] hover:bg-[var(--dex-mint)] border border-[var(--dex-sage)]',
  outline:
    'bg-[var(--dex-white)] text-[var(--dex-text-primary)] hover:bg-[var(--dex-offwhite)] hover:border-[var(--dex-border-strong)] border border-[var(--dex-border)]',
  ghost:
    'bg-transparent text-[var(--dex-text-secondary)] hover:bg-[var(--dex-surface-muted)]/70 hover:text-[var(--dex-forest)] border border-transparent',
  danger:
    'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: `min-h-[36px] px-3 py-1.5 text-xs rounded-[var(--dex-radius-md)] gap-1.5 ${dexTransition.fast}`,
  md: `min-h-[44px] px-4 py-2.5 text-xs sm:text-sm rounded-[var(--dex-radius-lg)] gap-2 ${dexTransition.fast}`,
  lg: `min-h-[48px] px-5 py-3 text-sm rounded-[var(--dex-radius-lg)] gap-2 ${dexTransition.fast}`,
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-semibold dex-press select-none disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
};

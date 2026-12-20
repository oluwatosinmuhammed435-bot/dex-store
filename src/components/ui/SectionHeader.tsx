import React from 'react';
import { Link } from 'react-router-dom';
import { dexText } from '../../design-system/typography';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  ctaOnClick?: () => void;
  className?: string;
}

/**
 * Standardised section header used across storefront and admin pages.
 * Consistent eyebrow, heading, optional description, and optional CTA link.
 * Prevents section header drift across pages.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaTo,
  ctaOnClick,
  className = '',
}) => {
  const cta = ctaLabel ? (
    ctaTo ? (
      <Link
        to={ctaTo}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--dex-brand)] hover:text-[var(--dex-forest)] transition-colors whitespace-nowrap shrink-0"
      >
        {ctaLabel}
      </Link>
    ) : (
      <button
        type="button"
        onClick={ctaOnClick}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--dex-brand)] hover:text-[var(--dex-forest)] transition-colors whitespace-nowrap shrink-0 dex-press"
      >
        {ctaLabel}
      </button>
    )
  ) : null;

  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 ${className}`}>
      <div className="space-y-1">
        {eyebrow && (
          <p className={dexText.label}>{eyebrow}</p>
        )}
        <h2 className={dexText.heading2}>{title}</h2>
        {description && <p className={dexText.caption}>{description}</p>}
      </div>
      {cta && <div className="shrink-0">{cta}</div>}
    </div>
  );
};

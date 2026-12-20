import React from 'react';
import { formatNaira } from '../../utils/catalogue';
import { dexText } from '../../design-system/typography';

export interface PriceProps {
  amount: number;
  variant?: 'sm' | 'base' | 'lg' | 'xl';
  className?: string;
  /**
   * When true, renders the price without the ₦ symbol prefix.
   * Useful when the symbol is shown elsewhere in the UI.
   */
  hideSymbol?: boolean;
}

/**
 * Consistent Naira price display using tabular numerals for vertical alignment.
 * Delegates formatting to the existing formatNaira utility to preserve
 * Nigerian Naira formatting rules (₦ symbol, en-NG thousands separators).
 */
export const Price: React.FC<PriceProps> = ({
  amount,
  variant = 'base',
  className = '',
  hideSymbol = false,
}) => {
  const formatted = formatNaira(amount);
  const display = hideSymbol ? formatted.replace(/^₦/, '') : formatted;

  const VARIANT_CLASSES: Record<string, string> = {
    sm: dexText.priceSm,
    base: dexText.price,
    lg: dexText.priceLg,
    xl: dexText.priceXl,
  };

  return (
    <span className={`${VARIANT_CLASSES[variant]} ${className}`} aria-label={formatted}>
      {display}
    </span>
  );
};

import React from 'react';
import { Badge, getAvailabilityBadgeVariant } from './Badge';
import { dexText } from '../../design-system/typography';

export interface AvailabilityBadgeProps {
  availability: string;
  className?: string;
}

/**
 * Availability status badge with consistent mapping:
 * - In Stock → success (green)
 * - Available on Order → warning (amber)
 * - Out of Stock → danger (red)
 *
 * Wraps the existing Badge component so availability styling stays
 * in one place across product cards, PDP, cart, and admin.
 */
export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({
  availability,
  className = '',
}) => {
  const variant = getAvailabilityBadgeVariant(availability);
  const label =
    availability === 'Available on Order' ? 'On Order' : availability;

  return (
    <Badge variant={variant} dot className={className}>
      {label}
    </Badge>
  );
};

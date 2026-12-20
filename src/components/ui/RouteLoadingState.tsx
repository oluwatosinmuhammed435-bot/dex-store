import React from 'react';

/**
 * Lightweight loading indicator displayed while a lazy-loaded route chunk is
 * being fetched. Respects prefers-reduced-motion via the motion-safe modifier.
 */
export const RouteLoadingState: React.FC = () => {
  return (
    <div
      className="flex flex-col items-center justify-center gap-2.5 min-h-[300px] p-6"
      role="status"
      aria-label="Loading page…"
    >
      <div
        className="w-10 h-10 rounded-full border border-[var(--dex-border)] border-t-[var(--dex-brand)] motion-safe:animate-spin"
        aria-hidden="true"
      />
      <p className="text-xs sm:text-sm text-[var(--dex-text-secondary)] font-medium">
        Loading…
      </p>
    </div>
  );
};

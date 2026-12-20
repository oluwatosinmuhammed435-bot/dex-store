import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EmptyState, Shell } from '../components/ui';
import { dexRadius } from '../design-system/tokens';

export const NotFoundPage: React.FC = () => {
  const { storeConfig } = useStoreData();
  useDocumentTitle('Page Not Found', storeConfig.brandName);

  return (
    <Shell maxWidth="xl">
      <div className="bg-[var(--dex-offwhite)] min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-xl w-full">
          <EmptyState
            icon={<Compass className="w-6 h-6" aria-hidden="true" />}
            eyebrow="404 · Page Not Found"
            title="We couldn't find that page"
            description="The page or product link you opened may have moved or is no longer listed in the catalogue."
            primaryAction={
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-forest)] min-h-[44px] w-full sm:w-auto dex-press shadow-xs"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            }
            secondaryAction={
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--dex-forest)] bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] hover:border-[var(--dex-border-strong)] min-h-[44px] w-full sm:w-auto dex-press"
              >
                <ShoppingBag className="w-4 h-4 shrink-0 text-[var(--dex-brand)]" aria-hidden="true" />
                <span>Browse Shop</span>
              </Link>
            }
          />
        </div>
      </div>
    </Shell>
  );
};

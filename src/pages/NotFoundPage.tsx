import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EmptyState } from '../components/ui';

export const NotFoundPage: React.FC = () => {
  const { storeConfig } = useStoreData();
  useDocumentTitle('Page Not Found', storeConfig.brandName);

  return (
    <div className="bg-[#F7FAF8] min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-xl w-full">
        <EmptyState
          icon={<Compass className="w-6 h-6" aria-hidden="true" />}
          eyebrow="404 · Page Not Found"
          title="We couldn't find that page"
          description="The page or product link you opened may have moved or is no longer listed in the catalogue."
          primaryAction={
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[#176B45] rounded-xl hover:bg-[#123D2A] min-h-[44px] w-full sm:w-auto dex-press shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          }
          secondaryAction={
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#123D2A] bg-[#FFFFFF] border border-[#E2EAE5] rounded-xl hover:bg-[#EAF5EE] hover:border-[#B8DCC5] min-h-[44px] w-full sm:w-auto dex-press"
            >
              <ShoppingBag className="w-4 h-4 shrink-0 text-[#176B45]" aria-hidden="true" />
              <span>Browse Shop</span>
            </Link>
          }
        />
      </div>
    </div>
  );
};

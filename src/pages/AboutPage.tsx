import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { buildWhatsAppGeneralUrl } from '../utils/catalogue';
import { SectionHeader, Shell } from '../components/ui';
import { dexRadius } from '../design-system/tokens';

export const AboutPage: React.FC = () => {
  const { storeConfig } = useStoreData();
  useDocumentTitle('About', storeConfig.brandName);
  const whatsappUrl = buildWhatsAppGeneralUrl(
    `Hello ${storeConfig.brandName}, I have an enquiry regarding your product catalogue.`,
    storeConfig.whatsappNumber
  );

  return (
    <Shell maxWidth="xl">
      <section className="bg-[var(--dex-offwhite)] border-b border-[var(--dex-border)]">
        <div className="py-10 sm:py-12 space-y-2.5">
          <SectionHeader
            eyebrow="About"
            title={`About ${storeConfig.brandName}`}
            description={`${storeConfig.tagline}. Built around clarity, dependable specifications, and direct customer ordering via WhatsApp.`}
          />
        </div>
      </section>

      <section className="py-12 sm:py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-xl font-bold text-[var(--dex-text-primary)]">
              Focused Commercial Retail Experience
            </h2>
            <p className="text-sm sm:text-base text-[var(--dex-text-secondary)] leading-relaxed">
              {storeConfig.brandName} is structured to serve customers looking for curated clothing, stylish footwear, structured bags, and everyday fashion accessories without unnecessary checkout complexity.
            </p>
            <p className="text-sm sm:text-base text-[var(--dex-text-secondary)] leading-relaxed">
              Every item in our catalogue is presented with clear Nigerian Naira (₦) pricing, availability status, and reference codes. Customers can browse by department, check sizing and material notes, select quantities, and initiate a direct WhatsApp conversation with a pre-filled order message.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[var(--dex-offwhite)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] p-6 sm:p-8 space-y-5 shadow-xs">
            <h3 className="text-base font-bold text-[var(--dex-forest)]">
              Core Storefront Principles
            </h3>
            <ul className="space-y-3 text-sm text-[var(--dex-text-secondary)]">
              <li className="pb-3 border-b border-[var(--dex-border)]">
                <strong className="text-[var(--dex-text-primary)] block">Structured Departments</strong>
                Organized collections across Clothing, Shoes, Bags, and Accessories.
              </li>
              <li className="pb-3 border-b border-[var(--dex-border)]">
                <strong className="text-[var(--dex-text-primary)] block">Transparent Naira Pricing</strong>
                Clear unit prices and automatic quantity totals in ₦.
              </li>
              <li>
                <strong className="text-[var(--dex-text-primary)] block">Direct WhatsApp Coordination</strong>
                Instant click-to-chat order sheets with product name, price, reference, and quantity.
              </li>
            </ul>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[var(--dex-brand)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-forest)] min-h-[44px] dex-press"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--dex-forest)] bg-[var(--dex-white)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] hover:bg-[var(--dex-pale)] hover:border-[var(--dex-border-strong)] min-h-[44px] dex-press"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
};

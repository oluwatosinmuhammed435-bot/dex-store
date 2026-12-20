import React from 'react';
import { Link } from 'react-router-dom';
import authFashionEditorial from '../assets/images/auth_fashion_editorial.jpg';
import { dexColors, dexRadius } from '../design-system/tokens';

interface AdminAuthShellProps {
  brandName: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AdminAuthShell: React.FC<AdminAuthShellProps> = ({
  brandName,
  eyebrow = 'Admin Workspace',
  title,
  subtitle,
  children,
  footer,
}) => {
  return (
    <div className={`min-h-dvh bg-[${dexColors.white}] lg:grid lg:grid-cols-12`}>
      {/* DESKTOP LEFT PANEL (lg+): Full-Height Editorial Fashion Split */}
      <aside className={`hidden lg:flex lg:col-span-6 xl:col-span-7 relative flex-col justify-between overflow-hidden bg-[${dexColors.deep}] p-10 xl:p-14`}>
        <img
          src={authFashionEditorial}
          alt={`${brandName} boutique collection studio with tailored linen, knitwear, leather tote, and minimalist sneakers`}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0E3021]/95 via-[#0E3021]/45 to-[#0E3021]/30"
          aria-hidden="true"
        />

        {/* Brand Lockup */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <span className={`w-9 h-9 rounded-[${dexRadius.lg}] bg-[${dexColors.brand}] border border-[${dexColors.fresh}]/40 text-[${dexColors.white}] font-display font-bold text-base inline-flex items-center justify-center shadow-sm`}>
              D
            </span>
            <span className="text-lg font-extrabold text-[${dexColors.white}] tracking-tight group-hover:text-[${dexColors.mint}] transition-colors">
              {brandName}
            </span>
          </Link>
          <span className={`px-3 py-1 rounded-[${dexRadius.full}] bg-[${dexColors.white}]/12 backdrop-blur-xs border border-[${dexColors.white}]/15 text-[11px] font-semibold tracking-wide text-[${dexColors.pale}]`}>
            Store Management
          </span>
        </div>

        {/* Bottom Editorial Caption */}
        <div className="relative z-10 max-w-lg space-y-5">
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9CDCB8]">
              Storefront Control
            </p>
            <h2 className="font-display text-3xl xl:text-4xl font-extrabold text-[#FFFFFF] tracking-tight leading-[1.12]">
              Curate collections, pricing, and live inventory.
            </h2>
            <p className="text-sm text-[#D9F0E2]/90 leading-relaxed max-w-md">
              Organize products under departments, compress photography automatically, and keep your WhatsApp order desk ready.
            </p>
          </div>

          <div className="pt-4 border-t border-[#FFFFFF]/15 grid grid-cols-3 gap-4 text-xs">
            <div>
              <p className="font-semibold text-[#FFFFFF]">Apparel &amp; Goods</p>
              <p className="text-[#B8DCC5]/85 text-[11px] mt-0.5">Categorized Stock</p>
            </div>
            <div>
              <p className="font-semibold text-[#FFFFFF]">WebP Pipeline</p>
              <p className="text-[#B8DCC5]/85 text-[11px] mt-0.5">Auto-Optimized</p>
            </div>
            <div>
              <p className="font-semibold text-[#FFFFFF]">WhatsApp Desk</p>
              <p className="text-[#B8DCC5]/85 text-[11px] mt-0.5">Direct Orders</p>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL (Desktop) & STACKED HERO + SHEET (Mobile < lg) */}
      <main className="flex flex-col min-h-dvh lg:col-span-6 xl:col-span-5 bg-[#FFFFFF]">
        {/* Mobile Editorial Hero Banner (< lg) */}
        <div className="lg:hidden relative h-48 sm:h-56 w-full shrink-0 overflow-hidden bg-[#0E3021]">
          <img
            src={authFashionEditorial}
            alt={`${brandName} boutique studio showcase`}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0E3021]/92 via-[#0E3021]/45 to-[#0E3021]/25"
            aria-hidden="true"
          />

          <div className="relative z-10 h-full flex flex-col justify-between px-5 pt-5 pb-9">
            <div className="flex items-center justify-between gap-2">
              <Link to="/" className="inline-flex items-center gap-2">
                <span className={`w-8 h-8 rounded-[${dexRadius.md}] bg-[${dexColors.brand}] border border-[${dexColors.fresh}]/40 text-[${dexColors.white}] font-display font-bold text-sm inline-flex items-center justify-center shadow-xs`}>
                  D
                </span>
                <span className="text-base font-extrabold text-[#FFFFFF] tracking-tight">
                  {brandName}
                </span>
              </Link>
              <span className={`px-2.5 py-0.5 rounded-[${dexRadius.full}] bg-[${dexColors.white}]/12 border border-[${dexColors.white}]/15 text-[10px] font-semibold text-[${dexColors.pale}]`}>
                Admin
              </span>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9CDCB8]">
                Store Management
              </p>
              <p className="text-xs sm:text-sm font-medium text-[#EAF5EE]/95 mt-0.5">
                Curated Clothing, Footwear, Bags &amp; Accessories
              </p>
            </div>
          </div>
        </div>

        {/* Elevated White Form Sheet on Mobile, Crisp Centered Panel on Desktop */}
        <div className="flex-1 -mt-6 relative z-10 rounded-t-3xl bg-[#FFFFFF] px-5 pt-6 pb-8 shadow-[0_-8px_28px_rgba(14,48,33,0.14)] lg:mt-0 lg:rounded-none lg:shadow-none lg:px-10 xl:px-16 lg:py-12 lg:flex lg:flex-col lg:justify-center">
          <div className="w-full max-w-[400px] mx-auto space-y-6">
            <header className="space-y-1.5">
              <p className={`text-[11px] font-bold uppercase tracking-[0.16em] text-[${dexColors.brand}]`}>
                {eyebrow}
              </p>
              <h1 className={`font-display text-2xl sm:text-[26px] font-extrabold text-[${dexColors.forest}] tracking-tight leading-tight`}>
                {title}
              </h1>
              <p className={`text-xs sm:text-sm text-[${dexColors.textSecondary}] leading-relaxed`}>
                {subtitle}
              </p>
            </header>

            {children}

            {footer && (
              <div className="pt-4 border-t border-[#E2EAE5]">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

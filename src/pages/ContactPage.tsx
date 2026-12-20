import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { buildWhatsAppGeneralUrl } from '../utils/catalogue';
import { Button, Input, Select, Textarea, SectionHeader, Shell } from '../components/ui';
import { dexRadius } from '../design-system/tokens';

export const ContactPage: React.FC = () => {
  const { categories, storeConfig } = useStoreData();
  useDocumentTitle('Contact & Order Desk', storeConfig.brandName);
  const [customerName, setCustomerName] = useState('');
  const [department, setDepartment] = useState('General Enquiry');
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [validationError, setValidationError] = useState('');

  const composedMessage = [
    `Hello ${storeConfig.brandName},`,
    customerName.trim() ? `Name: ${customerName.trim()}` : null,
    `Department: ${department}`,
    enquiryNotes.trim()
      ? `Enquiry: ${enquiryNotes.trim()}`
      : 'I would like assistance with product availability and ordering.',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = buildWhatsAppGeneralUrl(composedMessage, storeConfig.whatsappNumber);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryNotes.trim()) {
      setValidationError('Please enter a brief enquiry message before opening WhatsApp.');
      return;
    }
    setValidationError('');
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Shell maxWidth="xl">
      <section className="bg-[var(--dex-offwhite)] border-b border-[var(--dex-border)]">
        <div className="py-10 sm:py-12 space-y-2.5">
          <SectionHeader
            eyebrow="Contact"
            title="Contact &amp; WhatsApp Order Desk"
            description="Reach out to {storeConfig.brandName} via WhatsApp for sizing questions, bulk orders, or general product enquiries."
          />
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Left Column: Contact Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-[var(--dex-text-primary)]">
                Storefront Contact Channels
              </h2>
              <p className="text-sm text-[var(--dex-text-secondary)] leading-relaxed">
                Direct channels configured for {storeConfig.brandName}.
              </p>
            </div>

            <dl className="divide-y divide-[var(--dex-border)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] bg-[var(--dex-white)] px-5 text-sm shadow-xs">
              <div className="py-4 space-y-1">
                <dt className="text-xs font-semibold text-[var(--dex-brand)]">WhatsApp Order Line</dt>
                <dd className="text-[var(--dex-text-primary)] font-mono-num">
                  {storeConfig.whatsappDisplayPlaceholder}
                </dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="text-xs font-semibold text-[var(--dex-brand)]">Email Address</dt>
                <dd className="text-[var(--dex-text-primary)]">{storeConfig.emailPlaceholder}</dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="text-xs font-semibold text-[var(--dex-brand)]">Business Address</dt>
                <dd className="text-[var(--dex-text-primary)]">{storeConfig.addressPlaceholder}</dd>
              </div>
              <div className="py-4 space-y-1">
                <dt className="text-xs font-semibold text-[var(--dex-brand)]">Operating Hours</dt>
                <dd className="text-[var(--dex-text-primary)]">{storeConfig.businessHoursPlaceholder}</dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Interactive WhatsApp Enquiry Composer */}
          <div className="lg:col-span-7">
            <div className="bg-[var(--dex-offwhite)] border border-[var(--dex-border)] rounded-[${dexRadius.lg}] p-5 sm:p-8 space-y-5 shadow-xs">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[var(--dex-text-primary)]">
                  Prepare a WhatsApp Enquiry
                </h2>
                <p className="text-xs text-[var(--dex-text-secondary)]">
                  Fill in your enquiry details below to compose a pre-filled WhatsApp message.
                </p>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="contact-name"
                    label="Your Name (Optional)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tunde Adebayo"
                  />

                  <Select
                    id="contact-department"
                    label="Product Category"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                    <option value="General Enquiry">General Enquiry</option>
                  </Select>
                </div>

                <Textarea
                  id="contact-notes"
                  label="Enquiry Details"
                  rows={4}
                  value={enquiryNotes}
                  error={validationError}
                  onChange={(e) => {
                    setEnquiryNotes(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  placeholder="Specify the item name, preferred size or color, or product reference you are looking for…"
                />

                <div className="pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    leftIcon={<MessageCircle className="w-4 h-4" aria-hidden="true" />}
                  >
                    Open Enquiry in WhatsApp
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
};

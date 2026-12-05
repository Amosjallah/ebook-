import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Download, FileText, Minus, Plus, Trash2, X } from 'lucide-react';
import { COMPLETE_BUNDLE_PRODUCT, LICENSE_TIERS } from '../data/catalog';
import { CartItem, CurrencyCode, DigitalProduct, LicenseTier, PurchasedOrder } from '../types/store';
import { parseJsonResponse } from '../utils/api';
import { formatPrice, getUnitPriceUsd } from '../utils/currency';
import { downloadOrderInvoice, downloadProductEdition } from '../utils/download';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: DigitalProduct[];
  currency: CurrencyCode;
  onClose: () => void;
  onUpdateQty: (productId: string, licenseTier: LicenseTier, delta: number) => void;
  onRemoveItem: (productId: string, licenseTier: LicenseTier) => void;
  onCompleteOrder: (order: PurchasedOrder) => void;
}

export function CartDrawer({
  isOpen,
  items,
  products,
  currency,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
}: CartDrawerProps) {
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [taxId, setTaxId] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<PurchasedOrder | null>(null);

  const allProducts: DigitalProduct[] = [...products, COMPLETE_BUNDLE_PRODUCT];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (items.length > 0 && confirmedOrder) {
      setConfirmedOrder(null);
    }
  }, [items.length, confirmedOrder]);

  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => {
      const product = allProducts.find((p) => p.id === item.productId);
      if (!product) return null;
      const unitPriceUsd = getUnitPriceUsd(product.basePriceUsd, item.licenseTier);
      return {
        ...item,
        product,
        unitPriceUsd,
        lineTotalUsd: unitPriceUsd * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotalUsd = detailedItems.reduce((acc, item) => acc + item.lineTotalUsd, 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !email.trim() || !email.includes('@')) {
      setError('Please enter your company or recipient name and a valid work email address.');
      return;
    }
    setError('');
    setIsSubmitting(true);

    const draftOrder = {
      companyName: companyName.trim(),
      email: email.trim(),
      country: country.trim() || 'Global',
      taxId: taxId.trim() || undefined,
      currency,
      totalAmountUsd: subtotalUsd,
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        title: entry.product.title,
        licenseTier: entry.licenseTier,
        quantity: entry.quantity,
        unitPriceUsd: entry.unitPriceUsd,
        formats: entry.product.formats,
      })),
    };

    let finalOrder: PurchasedOrder;
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draftOrder),
      });
      if (response.ok) {
        const data = await parseJsonResponse<{ order: PurchasedOrder }>(response);
        finalOrder = data.order;
      } else {
        throw new Error('Order persistence failed');
      }
    } catch {
      finalOrder = {
        ...draftOrder,
        orderNumber: `MP-${Math.floor(100000 + Math.random() * 900000)}`,
        purchasedAt: new Date().toISOString(),
      };
    } finally {
      setIsSubmitting(false);
    }

    setConfirmedOrder(finalOrder);
    onCompleteOrder(finalOrder);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag and checkout"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-[#FAF7F2] border-l border-[#E4DDD0] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E4DDD0] flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-[#222422]">
            {confirmedOrder ? 'Order Confirmed' : 'Your Digital Bag'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-2 text-[#5D5E58] hover:text-[#222422] hover:bg-[#EFE7DA] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 bg-[#EFE7DA] border border-[#D4CBB9] rounded-xl">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#1E392B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#222422]">
                      Order {confirmedOrder.orderNumber} Confirmed — Ready for Instant Download
                    </p>
                    <p className="text-xs text-[#5D5E58] mt-1">
                      Issued to {confirmedOrder.companyName} ({confirmedOrder.email}) ·{' '}
                      {confirmedOrder.country}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#222422] mb-3">
                  Download Licensed Digital Editions
                </h3>
                <div className="space-y-3">
                  {confirmedOrder.items.map((item) => {
                    const product = allProducts.find((p) => p.id === item.productId);
                    const tier = LICENSE_TIERS[item.licenseTier];
                    return (
                      <div
                        key={`${item.productId}-${item.licenseTier}`}
                        className="p-4 border border-[#E4DDD0] rounded-xl flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#222422]">{item.title}</p>
                          <p className="text-xs text-[#5D5E58] mt-0.5">
                            {tier.name} · {tier.seatLabel} · {item.formats.join(', ')}
                          </p>
                        </div>
                        {product && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadProductEdition(
                                product,
                                item.licenseTier,
                                confirmedOrder.companyName
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Download</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4DDD0] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => downloadOrderInvoice(confirmedOrder)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#222422] border border-[#D4CBB9] rounded-lg hover:bg-[#EFE7DA] transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#1E392B]" strokeWidth={1.75} />
                  <span>Download Commercial Invoice (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="text-xs font-medium text-[#1E392B] hover:underline underline-offset-4 cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-lg text-[#222422] mb-2">Your digital bag is empty</p>
              <p className="text-sm text-[#5D5E58] mb-6">
                Browse our business ebooks or add the Complete Global Business Library bundle.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] transition-colors cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="divide-y divide-[#E4DDD0]">
                {detailedItems.map((entry) => {
                  const tier = LICENSE_TIERS[entry.licenseTier];
                  return (
                    <div
                      key={`${entry.productId}-${entry.licenseTier}`}
                      className="py-4 first:pt-0 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#222422] leading-snug">
                          {entry.product.title}
                        </h3>
                        <p className="text-xs text-[#5D5E58] mt-1">
                          {tier.name} ({tier.seatLabel}) · {entry.product.formats.join(', ')}
                        </p>

                        <div className="flex items-center gap-3 mt-3">
                          <div className="inline-flex items-center border border-[#D4CBB9] rounded-lg bg-[#EFE7DA]/60">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                onUpdateQty(entry.productId, entry.licenseTier, -1)
                              }
                              className="p-1.5 text-[#5D5E58] hover:text-[#222422] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono font-medium text-[#222422] tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                onUpdateQty(entry.productId, entry.licenseTier, 1)
                              }
                              className="p-1.5 text-[#5D5E58] hover:text-[#222422] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(entry.productId, entry.licenseTier)}
                            aria-label="Remove edition"
                            className="p-1.5 text-[#78716C] hover:text-[#B91C1C] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-sm font-medium text-[#222422] tabular-nums">
                          {formatPrice(entry.lineTotalUsd, currency)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form id="checkout-form" onSubmit={handleSubmit} className="pt-6 border-t border-[#E4DDD0] space-y-4">
                <h3 className="text-xs font-semibold text-[#222422]">
                  Business Billing &amp; Instant Delivery Details
                </h3>

                <div>
                  <label htmlFor="checkout-company" className="block text-xs text-[#5D5E58] mb-1">
                    Company or Recipient Name *
                  </label>
                  <input
                    id="checkout-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Harborline Systems Pte. Ltd."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs text-[#5D5E58] mb-1">
                    Work Email for Digital Delivery &amp; Receipt *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="finance@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-country" className="block text-xs text-[#5D5E58] mb-1">
                      Country / Jurisdiction
                    </label>
                    <select
                      id="checkout-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                    >
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>Germany</option>
                      <option>Singapore</option>
                      <option>Canada</option>
                      <option>Japan</option>
                      <option>Australia</option>
                      <option>Netherlands</option>
                      <option>Other Global Jurisdiction</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="checkout-tax" className="block text-xs text-[#5D5E58] mb-1">
                      VAT / GST / Tax ID (Optional)
                    </label>
                    <input
                      id="checkout-tax"
                      type="text"
                      value={taxId}
                      onChange={(e) => setTaxId(e.target.value)}
                      placeholder="e.g. GB123456789"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {error}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {!confirmedOrder && detailedItems.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E4DDD0] bg-[#EFE7DA]/70 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#5D5E58]">Total ({currency})</span>
              <span className="font-mono text-xl font-medium text-[#222422] tabular-nums">
                {formatPrice(subtotalUsd, currency)}
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full py-3 px-5 text-sm font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
            >
              {isSubmitting ? 'Processing Order...' : 'Complete Order & Unlock Downloads'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

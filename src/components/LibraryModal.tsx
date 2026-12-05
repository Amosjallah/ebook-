import { useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { COMPLETE_BUNDLE_PRODUCT, LICENSE_TIERS } from '../data/catalog';
import { DigitalProduct, PurchasedOrder } from '../types/store';
import { formatPrice } from '../utils/currency';
import { downloadOrderInvoice, downloadProductEdition } from '../utils/download';

interface LibraryModalProps {
  isOpen: boolean;
  orders: PurchasedOrder[];
  products: DigitalProduct[];
  onClose: () => void;
}

export function LibraryModal({ isOpen, orders, products, onClose }: LibraryModalProps) {
  const allProducts: DigitalProduct[] = [...products, COMPLETE_BUNDLE_PRODUCT];
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#171614]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#FAF7F2] border border-[#E4DDD0] rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#E4DDD0] flex items-center justify-between">
          <h2 id="library-title" className="font-serif text-xl font-medium text-[#222422]">
            Your Purchased Digital Library
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close library"
            className="p-2 text-[#5D5E58] hover:text-[#222422] hover:bg-[#EFE7DA] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-6">
          {orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-serif text-lg text-[#222422] mb-2">No purchased editions yet</p>
              <p className="text-sm text-[#5D5E58] max-w-md mx-auto mb-6">
                Once you complete an order, all licensed ebooks, templates, and VAT invoices remain
                available here for immediate re-download.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] transition-colors cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="p-5 border border-[#E4DDD0] rounded-xl bg-[#EFE7DA]/50 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E4DDD0]">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#222422]">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#5D5E58] mt-0.5">
                        {order.companyName} · {new Date(order.purchasedAt).toLocaleDateString()} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatPrice(order.totalAmountUsd, order.currency)}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadOrderInvoice(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#222422] border border-[#D4CBB9] bg-[#FAF7F2] rounded-lg hover:bg-[#EFE7DA] transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#1E392B]" strokeWidth={1.75} />
                      <span>Invoice</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {order.items.map((item) => {
                      const product = allProducts.find((p) => p.id === item.productId);
                      const tier = LICENSE_TIERS[item.licenseTier];
                      return (
                        <div
                          key={`${item.productId}-${item.licenseTier}`}
                          className="flex items-center justify-between gap-4 bg-[#FAF7F2] p-3.5 rounded-lg border border-[#E4DDD0]"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#222422]">{item.title}</p>
                            <p className="text-xs text-[#5D5E58]">
                              {tier.name} ({tier.seatLabel}) · {item.formats.join(', ')}
                            </p>
                          </div>
                          {product && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadProductEdition(
                                  product,
                                  item.licenseTier,
                                  order.companyName
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { BookOpen, Check, Download, X } from 'lucide-react';
import { LICENSE_TIERS } from '../data/catalog';
import { CurrencyCode, DigitalProduct, LicenseTier } from '../types/store';
import { formatPrice, getUnitPriceUsd } from '../utils/currency';
import { downloadProductEdition } from '../utils/download';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: DigitalProduct | null;
  currency: CurrencyCode;
  initialTab?: 'overview' | 'sample';
  onClose: () => void;
  onAddToCart: (product: DigitalProduct, tier: LicenseTier) => void;
}

export function ProductDetailModal({
  product,
  currency,
  initialTab = 'overview',
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedTier, setSelectedTier] = useState<LicenseTier>('solo');
  const [activeTab, setActiveTab] = useState<'overview' | 'sample'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
    setSelectedTier('solo');
  }, [product, initialTab]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const priceUsd = getUnitPriceUsd(product.basePriceUsd, selectedTier);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1E1C]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[980px] max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border border-[#E4DDD0] rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#E4DDD0]">
          <div className="flex items-center gap-1 p-1 bg-[#EFE7DA] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[#FAF7F2] text-[#222422] shadow-xs'
                  : 'text-[#5D5E58] hover:text-[#222422]'
              }`}
            >
              Edition Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sample')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'sample'
                  ? 'bg-[#FAF7F2] text-[#222422] shadow-xs'
                  : 'text-[#5D5E58] hover:text-[#222422]'
              }`}
            >
              Read Sample &amp; Contents
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product preview"
            className="p-2 text-[#5D5E58] hover:text-[#222422] hover:bg-[#EFE7DA] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            {activeTab === 'overview' ? (
              <div className="space-y-4">
                <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E4DDD0] bg-[#EFE7DA]">
                  <ResilientImage
                    src={product.imageUrl}
                    alt={product.title}
                    title={product.title}
                    className="w-full h-full object-cover"
                    fallbackClassName="w-full h-full"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('sample')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#222422] border border-[#D4CBB9] rounded-lg hover:bg-[#EFE7DA] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#1E392B]" strokeWidth={1.75} />
                  <span>Open Chapter 1 Excerpt</span>
                </button>
              </div>
            ) : (
              <div className="p-5 bg-[#EFE7DA]/70 border border-[#E4DDD0] rounded-xl space-y-5">
                <div>
                  <h3 className="text-xs font-semibold text-[#222422] mb-3">
                    Table of Contents
                  </h3>
                  <ol className="space-y-2.5">
                    {product.tableOfContents.map((ch) => (
                      <li
                        key={ch.number}
                        className="flex items-baseline justify-between gap-3 text-xs border-b border-[#E4DDD0] pb-2 last:border-b-0 last:pb-0"
                      >
                        <span className="text-[#222422]">
                          <span className="font-mono text-[#5D5E58] mr-2">{ch.number}</span>
                          {ch.title}
                        </span>
                        <span className="font-mono text-[#5D5E58] whitespace-nowrap shrink-0 tabular-nums">
                          {ch.pages}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-4 border-t border-[#D4CBB9]">
                  <h4 className="font-serif text-base font-medium text-[#222422] mb-3">
                    {product.sampleChapterTitle}
                  </h4>
                  <div className="space-y-3 text-sm text-[#4A4B46] leading-relaxed">
                    {product.sampleExcerpt.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => downloadProductEdition(product, 'solo', 'Free Sample Reader')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E392B] hover:underline underline-offset-4 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Download Sample Dossier (.md)</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D5E58] mb-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.author}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{product.pages} pages</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">ISBN {product.isbn}</span>
              </div>

              <h2
                id="pdp-title"
                className="font-serif text-2xl sm:text-3xl font-medium text-[#222422] tracking-tight mb-2"
                style={{ textWrap: 'balance' }}
              >
                {product.title}
              </h2>
              <p className="text-sm text-[#5D5E58] leading-relaxed mb-5">{product.summary}</p>

              <div className="mb-6 pb-5 border-b border-[#E4DDD0]">
                <h3 className="text-xs font-semibold text-[#222422] mb-2.5">
                  Included Digital Deliverables ({product.formats.join(' · ')})
                </h3>
                <ul className="space-y-2 text-sm text-[#222422]">
                  {product.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#1E392B] mt-0.5 shrink-0" strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mb-6">
                <span className="block text-xs font-semibold text-[#222422] mb-2.5">
                  Choose Commercial License Tier
                </span>
                <div className="space-y-2.5">
                  {(Object.keys(LICENSE_TIERS) as LicenseTier[]).map((tierKey) => {
                    const tier = LICENSE_TIERS[tierKey];
                    const tierPriceUsd = getUnitPriceUsd(product.basePriceUsd, tierKey);
                    const isSelected = selectedTier === tierKey;
                    return (
                      <button
                        key={tierKey}
                        type="button"
                        onClick={() => setSelectedTier(tierKey)}
                        className={`w-full p-3.5 rounded-lg border text-left transition-colors duration-150 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B] ${
                          isSelected
                            ? 'bg-[#EFE7DA] border-[#1E392B]'
                            : 'bg-[#FAF7F2] border-[#E4DDD0] hover:border-[#A89E8E]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#222422]">
                            {tier.name} ·{' '}
                            <span className="font-normal text-[#5D5E58]">{tier.seatLabel}</span>
                          </div>
                          <div className="text-xs text-[#5D5E58] mt-0.5">{tier.description}</div>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#222422] tabular-nums whitespace-nowrap shrink-0">
                          {formatPrice(tierPriceUsd, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E4DDD0] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs text-[#5D5E58] block">
                  {LICENSE_TIERS[selectedTier].name} ({LICENSE_TIERS[selectedTier].seatLabel})
                </span>
                <span className="font-mono text-2xl font-medium text-[#222422] tabular-nums">
                  {formatPrice(priceUsd, currency)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedTier);
                  onClose();
                }}
                className="px-6 py-3 text-sm font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
              >
                Add Edition to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

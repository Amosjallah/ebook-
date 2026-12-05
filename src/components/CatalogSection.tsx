import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, Star } from 'lucide-react';
import { COMPLETE_BUNDLE_PRODUCT } from '../data/catalog';
import { CurrencyCode, DigitalProduct, ProductCategory } from '../types/store';
import { formatPrice } from '../utils/currency';
import { ResilientImage } from './ResilientImage';

interface CatalogSectionProps {
  ebooks: DigitalProduct[];
  toolkits: DigitalProduct[];
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  searchQuery: string;
  onResetFilters: () => void;
  currency: CurrencyCode;
  onOpenProduct: (product: DigitalProduct) => void;
  onQuickAdd: (product: DigitalProduct) => void;
}

interface CollectionMedallion {
  label: string;
  category: ProductCategory;
  bgClass: string;
  icon: 'books' | 'marketing' | 'entrepreneurship' | 'mindset' | 'leadership' | 'finance' | 'toolkits' | 'bundle';
  action?: 'bundle';
}

const COLLECTION_MEDALLIONS: CollectionMedallion[] = [
  { label: 'All Editions', category: 'All Editions', bgClass: 'bg-[#EAD4C0]', icon: 'books' },
  { label: 'Marketing & Sales', category: 'Marketing & Sales', bgClass: 'bg-[#E5E8DA]', icon: 'marketing' },
  { label: 'Entrepreneurship', category: 'Entrepreneurship', bgClass: 'bg-[#F1DDD0]', icon: 'entrepreneurship' },
  { label: 'Mindset & Focus', category: 'Mindset & Focus', bgClass: 'bg-[#EECEBC]', icon: 'mindset' },
  { label: 'Leadership', category: 'Leadership', bgClass: 'bg-[#F0DEC7]', icon: 'leadership' },
  { label: 'Finance & Money', category: 'Finance & Money', bgClass: 'bg-[#DCE3DD]', icon: 'finance' },
  { label: 'Workbooks & Kits', category: 'Workbooks & Toolkits', bgClass: 'bg-[#E8D6CE]', icon: 'toolkits' },
  { label: 'Library Bundle', category: 'All Editions', bgClass: 'bg-[#E6DFD3]', icon: 'bundle', action: 'bundle' },
];

function MedallionSvg({ icon }: { icon: CollectionMedallion['icon'] }) {
  switch (icon) {
    case 'books':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="11" y="13" width="26" height="6" rx="1.5" fill="#1E392B" stroke="#222422" strokeWidth="1.2" />
          <rect x="9" y="21" width="28" height="6" rx="1.5" fill="#C97A57" stroke="#222422" strokeWidth="1.2" />
          <rect x="12" y="29" width="25" height="6" rx="1.5" fill="#D9B675" stroke="#222422" strokeWidth="1.2" />
        </svg>
      );
    case 'marketing':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <path d="M13 21l16-7v20l-16-7v-6z" fill="#C97A57" stroke="#222422" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="10" y="20" width="5" height="8" rx="1.5" fill="#1E392B" stroke="#222422" strokeWidth="1.2" />
          <path d="M33 19c2.5 1.5 2.5 8.5 0 10M37 16c4 3 4 13 0 16" stroke="#1E392B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'entrepreneurship':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="13" y="10" width="22" height="28" rx="2" fill="#FAF7F2" stroke="#222422" strokeWidth="1.4" />
          <path d="M18 18h12M18 24h12M18 30h8" stroke="#1E392B" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'mindset':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <circle cx="24" cy="24" r="11" fill="#FAF7F2" stroke="#1E392B" strokeWidth="1.4" />
          <circle cx="24" cy="24" r="6" fill="#D9B675" stroke="#222422" strokeWidth="1.2" />
          <circle cx="24" cy="24" r="2.2" fill="#1E392B" />
        </svg>
      );
    case 'leadership':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <circle cx="24" cy="18" r="5" fill="#C97A57" stroke="#222422" strokeWidth="1.3" />
          <path d="M14 34c0-5 4.5-8 10-8s10 3 10 8" fill="#1E392B" stroke="#222422" strokeWidth="1.3" />
        </svg>
      );
    case 'finance':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="10" y="14" width="28" height="20" rx="2" fill="#1E392B" stroke="#222422" strokeWidth="1.2" />
          <path d="M16 28l5-6 5 4 6-7" stroke="#F5EFE6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'toolkits':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="12" y="12" width="10" height="10" rx="1.5" fill="#1E392B" />
          <rect x="26" y="12" width="10" height="10" rx="1.5" fill="#C97A57" />
          <rect x="12" y="26" width="10" height="10" rx="1.5" fill="#D9B675" />
          <rect x="26" y="26" width="10" height="10" rx="1.5" fill="#FAF7F2" stroke="#222422" strokeWidth="1.2" />
        </svg>
      );
    case 'bundle':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="11" y="16" width="26" height="19" rx="2" fill="#C97A57" stroke="#222422" strokeWidth="1.2" />
          <path d="M11 23h26M24 16v19" stroke="#FAF7F2" strokeWidth="1.6" />
          <path d="M24 16c-3-4-7-2-6 0h12c1-2-3-4-6 0z" fill="#1E392B" />
        </svg>
      );
  }
}

export function CatalogSection({
  ebooks,
  toolkits,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onResetFilters,
  currency,
  onOpenProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const ebooksRowRef = useRef<HTMLDivElement>(null);
  const toolkitsRowRef = useRef<HTMLDivElement>(null);

  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const isFiltered = selectedCategory !== 'All Editions' || searchQuery.trim().length > 0;

  return (
    <div id="collections" className="bg-[#FAF7F2]">
      {/* Shop by Collection */}
      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 pt-12 pb-10">
        <div className="flex items-center justify-center gap-4 mb-8">
          <span className="hidden sm:block h-px w-16 bg-[#D8CFC1]" />
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#222422] tracking-tight">
            Shop by Collection
          </h2>
          <span className="hidden sm:block h-px w-16 bg-[#D8CFC1]" />
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-4 sm:gap-6 justify-items-center">
          {COLLECTION_MEDALLIONS.map((item) => {
            const isSelected = !item.action && selectedCategory === item.category;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.action === 'bundle') {
                    onOpenProduct(COMPLETE_BUNDLE_PRODUCT);
                  } else {
                    onSelectCategory(item.category);
                    const targetId =
                      item.category === 'Workbooks & Toolkits' ? 'toolkits' : 'ebooks';
                    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="group flex flex-col items-center gap-2.5 text-center cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 ${item.bgClass} ${
                    isSelected ? 'ring-2 ring-[#1E392B] ring-offset-2 ring-offset-[#FAF7F2]' : ''
                  }`}
                >
                  <MedallionSvg icon={item.icon} />
                </span>
                <span className="text-xs font-medium text-[#3A3B36] group-hover:text-[#1E392B]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {isFiltered && (
          <div className="mt-8 flex items-center justify-center gap-3 text-xs text-[#5D5E58]">
            <span>
              Showing{' '}
              <strong className="text-[#222422] font-medium">
                {selectedCategory}
              </strong>
              {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''} ·{' '}
              {ebooks.length + toolkits.length}{' '}
              {ebooks.length + toolkits.length === 1 ? 'edition' : 'editions'}
            </span>
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[#1E392B] font-semibold underline underline-offset-4 cursor-pointer"
            >
              Clear filter
            </button>
          </div>
        )}
      </section>

      {/* Best Selling Ebooks */}
      {(ebooks.length > 0 || !isFiltered || toolkits.length === 0) && (
      <section id="ebooks" className="max-w-[1260px] mx-auto px-4 sm:px-6 pt-4 pb-12">
        <div className="relative flex items-center justify-center mb-7">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#222422] tracking-tight">
            {selectedCategory !== 'All Editions' && ebooks.length > 0
              ? `${selectedCategory} Ebooks`
              : 'Best Selling Ebooks'}
          </h2>
          <button
            type="button"
            onClick={onResetFilters}
            className="absolute right-0 text-xs font-medium text-[#4A4B46] underline underline-offset-4 hover:text-[#1E392B] cursor-pointer"
          >
            View all
          </button>
        </div>

        {ebooks.length === 0 ? (
          <div className="py-12 text-center border border-[#EAE2D6] rounded-xl bg-[#F4EEE4]/60">
            <p className="font-serif text-base text-[#222422] mb-2">
              No ebooks match your current filter
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#1E392B] rounded-md cursor-pointer"
            >
              Show All Editions
            </button>
          </div>
        ) : (
          <div className="relative group/row">
            <button
              type="button"
              onClick={() => scrollRow(ebooksRowRef, -1)}
              aria-label="Scroll ebooks left"
              className="hidden md:flex absolute -left-4 top-1/3 z-10 w-8 h-8 rounded-full bg-white border border-[#DED5C8] shadow-xs items-center justify-center text-[#4A4B46] hover:text-[#1E392B] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={ebooksRowRef}
              className="grid grid-flow-col auto-cols-[72%] sm:auto-cols-[44%] md:auto-cols-[30%] lg:auto-cols-[18.8%] gap-5 overflow-x-auto no-scrollbar pb-2"
            >
              {ebooks.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="w-full aspect-[3/4] rounded-md overflow-hidden border border-[#E6DDD0] bg-[#EFE8DC] mb-3 shadow-xs cursor-pointer block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.title}
                        title={product.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        fallbackClassName="w-full h-full"
                      />
                    </button>

                    <h3 className="text-[13px] font-semibold text-[#222422] leading-snug line-clamp-1">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left hover:text-[#1E392B] cursor-pointer"
                      >
                        {product.title}
                      </button>
                    </h3>
                    <p className="text-[11px] text-[#6E6B63] mt-0.5 truncate">
                      {product.category} · {product.author}
                    </p>

                    <div className="flex items-center gap-1 mt-1.5">
                      <div className="flex items-center text-[#E09F3E]" aria-hidden="true">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#5D5E58] tabular-nums ml-0.5">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2 pt-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-xs font-semibold text-[#222422] tabular-nums">
                        {formatPrice(product.basePriceUsd, currency)}
                      </span>
                      {product.compareAtPriceUsd && (
                        <span className="font-mono text-[11px] text-[#8E887E] line-through tabular-nums">
                          {formatPrice(product.compareAtPriceUsd, currency)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickAdd(product)}
                      aria-label={`Add ${product.title} to bag`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1E392B] border border-[#C9BFA9] rounded hover:bg-[#1E392B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollRow(ebooksRowRef, 1)}
              aria-label="Scroll ebooks right"
              className="hidden md:flex absolute -right-4 top-1/3 z-10 w-8 h-8 rounded-full bg-white border border-[#DED5C8] shadow-xs items-center justify-center text-[#4A4B46] hover:text-[#1E392B] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
      )}

      {/* Best Selling Playbooks & Executive Toolkits */}
      {(toolkits.length > 0 || !isFiltered) && (
      <section id="toolkits" className="max-w-[1260px] mx-auto px-4 sm:px-6 pt-2 pb-14">
        <div className="relative flex items-center justify-center mb-7">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#222422] tracking-tight">
            Playbooks &amp; Executive Toolkits
          </h2>
          <button
            type="button"
            onClick={onResetFilters}
            className="absolute right-0 text-xs font-medium text-[#4A4B46] underline underline-offset-4 hover:text-[#1E392B] cursor-pointer"
          >
            View all
          </button>
        </div>

        {toolkits.length === 0 ? (
          <div className="py-10 text-center border border-[#EAE2D6] rounded-xl bg-[#F4EEE4]/60">
            <p className="text-sm text-[#5D5E58]">
              No toolkits match your current search filter.
            </p>
          </div>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => scrollRow(toolkitsRowRef, -1)}
              aria-label="Scroll toolkits left"
              className="hidden md:flex absolute -left-4 top-1/3 z-10 w-8 h-8 rounded-full bg-white border border-[#DED5C8] shadow-xs items-center justify-center text-[#4A4B46] hover:text-[#1E392B] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={toolkitsRowRef}
              className="grid grid-flow-col auto-cols-[72%] sm:auto-cols-[44%] md:auto-cols-[30%] lg:auto-cols-[18.8%] gap-5 overflow-x-auto no-scrollbar pb-2"
            >
              {toolkits.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="w-full aspect-[3/4] rounded-md overflow-hidden border border-[#E6DDD0] bg-[#EFE8DC] mb-3 shadow-xs cursor-pointer block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.title}
                        title={product.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        fallbackClassName="w-full h-full"
                      />
                    </button>

                    <h3 className="text-[13px] font-semibold text-[#222422] leading-snug line-clamp-1">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left hover:text-[#1E392B] cursor-pointer"
                      >
                        {product.title}
                      </button>
                    </h3>
                    <p className="text-[11px] text-[#6E6B63] mt-0.5 truncate">
                      {product.category} · {product.formatShort}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2.5">
                    <span className="font-mono text-xs font-semibold text-[#222422] tabular-nums">
                      {formatPrice(product.basePriceUsd, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product)}
                      aria-label={`Add ${product.title} to bag`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1E392B] border border-[#C9BFA9] rounded hover:bg-[#1E392B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollRow(toolkitsRowRef, 1)}
              aria-label="Scroll toolkits right"
              className="hidden md:flex absolute -right-4 top-1/3 z-10 w-8 h-8 rounded-full bg-white border border-[#DED5C8] shadow-xs items-center justify-center text-[#4A4B46] hover:text-[#1E392B] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
      )}
    </div>
  );
}

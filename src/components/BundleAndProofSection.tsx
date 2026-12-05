import { FormEvent, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Mail, Star } from 'lucide-react';
import { COMPLETE_BUNDLE_PRODUCT, EDITORIAL_QUOTES } from '../data/catalog';
import { CurrencyCode, DigitalProduct, LicenseTier } from '../types/store';
import { formatPrice, getUnitPriceUsd } from '../utils/currency';
import { ResilientImage } from './ResilientImage';

interface BundleAndProofSectionProps {
  currency: CurrencyCode;
  selectedBundleTier: LicenseTier;
  onAddBundle: (product: DigitalProduct, tier: LicenseTier) => void;
  onInspectBundle: () => void;
}

export function BundleAndProofSection({
  currency,
  selectedBundleTier,
  onAddBundle,
  onInspectBundle,
}: BundleAndProofSectionProps) {
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [quoteOffset, setQuoteOffset] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const bundlePriceUsd = getUnitPriceUsd(COMPLETE_BUNDLE_PRODUCT.basePriceUsd, selectedBundleTier);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setSubscribed(true);
    setNewsletterEmail('');
  };

  const orderedQuotes = [
    EDITORIAL_QUOTES[quoteOffset % EDITORIAL_QUOTES.length],
    EDITORIAL_QUOTES[(quoteOffset + 1) % EDITORIAL_QUOTES.length],
    EDITORIAL_QUOTES[(quoteOffset + 2) % EDITORIAL_QUOTES.length],
  ];

  return (
    <>
      {/* Our Story / Complete Library Editorial Card */}
      <section id="story" className="max-w-[1260px] mx-auto px-4 sm:px-6 pb-16">
        <div className="relative bg-[#EFE7DA] border border-[#E2D8C8] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[260px]">
            <ResilientImage
              src="/src/assets/images/book_unit_economics_1795049475354.jpg"
              alt="Meridian Press printed and digital strategy edition"
              title="Our Story"
              className="w-full h-full lg:h-full object-cover"
              fallbackClassName="w-full h-full min-h-[260px]"
            />
          </div>

          <div className="lg:col-span-7 relative p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 180"
              className="hidden sm:block absolute right-6 top-6 w-24 h-36 text-[#CBBFA9] pointer-events-none"
              fill="none"
            >
              <path
                d="M65 165C60 110 75 65 95 20M68 110C45 100 32 82 28 65M72 80C90 74 102 60 108 45M66 135C86 128 98 116 105 100"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>

            <span className="text-xs font-medium text-[#5D5E58] mb-2">
              Our Story · Enterprise Library
            </span>
            <h2
              className="font-serif text-2xl sm:text-3xl font-medium text-[#222422] leading-snug mb-3 max-w-md"
              style={{ textWrap: 'balance' }}
            >
              For the operators, founders &amp; lifelong learners.
            </h2>
            <p className="text-sm text-[#4A4B46] leading-relaxed max-w-lg mb-6">
              Meridian Press began with a straightforward goal: replace vague business advice with
              practitioner-authored digital manuals, unlocked spreadsheets, and cross-border legal
              checklists. Acquire our entire library at 30% savings (
              <span className="font-mono font-medium text-[#222422] tabular-nums">
                {formatPrice(bundlePriceUsd, currency)}
              </span>{' '}
              for team-wide access).
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onAddBundle(COMPLETE_BUNDLE_PRODUCT, selectedBundleTier)}
                className="px-5 py-2.5 text-sm font-medium text-[#FAF7F2] bg-[#1E392B] rounded-md hover:bg-[#284B39] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
              >
                Add Complete Library
              </button>
              <button
                type="button"
                onClick={onInspectBundle}
                className="px-5 py-2.5 text-sm font-medium text-[#1E392B] border border-[#C9BFA9] bg-[#FAF7F2] rounded-md hover:bg-[#F5EFE6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
              >
                Inspect All Volumes
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* What Global Readers Say */}
      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#222422] tracking-tight">
            What Global Readers Say
          </h2>
          <span
            aria-hidden="true"
            className="block font-serif text-3xl leading-none text-[#C4B7A3] mt-2"
          >
            “
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setQuoteOffset((prev) => (prev - 1 + EDITORIAL_QUOTES.length) % EDITORIAL_QUOTES.length)
            }
            aria-label="Previous reader review"
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-[#DED5C8] shadow-xs items-center justify-center text-[#4A4B46] hover:text-[#1E392B] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {orderedQuotes.map((q) => {
              const isLiked = likedIds.includes(q.id);
              return (
                <blockquote
                  key={q.id}
                  className="relative bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg p-6 text-center flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-center gap-1 text-[#E09F3E] mb-3">
                      {Array.from({ length: q.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#3A3B36] leading-relaxed mb-4">
                      “{q.quote}”
                    </p>
                  </div>

                  <footer className="flex items-center justify-between pt-2">
                    <div className="text-left">
                      <span className="block text-xs font-semibold text-[#222422]">
                        — {q.name}
                      </span>
                      <span className="block text-[11px] text-[#6E6B63]">
                        {q.role}, {q.organization} · {q.city}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleLike(q.id)}
                      aria-label={`Mark ${q.name} review helpful`}
                      className="p-1.5 text-[#78716C] hover:text-[#C97A57] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${isLiked ? 'fill-[#C97A57] text-[#C97A57]' : ''}`}
                      />
                    </button>
                  </footer>
                </blockquote>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setQuoteOffset((prev) => (prev + 1) % EDITORIAL_QUOTES.length)}
            aria-label="Next reader review"
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-[#DED5C8] shadow-xs items-center justify-center text-[#4A4B46] hover:text-[#1E392B] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Warm Peach Newsletter Strip */}
      <section className="bg-[#E9C1A6] border-t border-[#DFB294]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-7 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex w-14 h-11 rounded border border-[#A07A62]/40 items-center justify-center text-[#5A4232]">
              <Mail className="w-6 h-6" strokeWidth={1.3} />
            </div>
            <div>
              <p className="text-xs font-medium text-[#4A3628]">
                Stay Inspired
              </p>
              <h3 className="font-serif text-lg sm:text-xl font-medium text-[#222422] leading-snug">
                Get executive briefings &amp; new editions in your inbox.
              </h3>
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {subscribed ? (
              <p className="text-xs font-semibold text-[#1E392B] bg-[#FAF7F2]/80 px-4 py-2.5 rounded-md">
                Subscribed — check your inbox for our 2026 Treasury &amp; Ops reading list.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div>
                  <label htmlFor="newsletter-email" className="sr-only">
                    Work email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your work email address"
                    className="w-full sm:w-72 px-3.5 py-2.5 text-xs bg-white border border-[#D4B097] rounded-md text-[#222422] placeholder:text-[#8A857C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-[#FAF7F2] bg-[#1E392B] rounded-md hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

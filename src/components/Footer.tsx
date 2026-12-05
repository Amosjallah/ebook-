import { BookOpen, Globe, Mail, MapPin } from 'lucide-react';
import { CURRENCIES } from '../data/catalog';
import { CurrencyCode } from '../types/store';

interface FooterProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenLibrary: () => void;
  onOpenBundle: () => void;
  onOpenPublisher: () => void;
}

export function Footer({
  currency,
  onCurrencyChange,
  onOpenLibrary,
  onOpenBundle,
  onOpenPublisher,
}: FooterProps) {
  return (
    <footer id="footer" className="bg-[#1E392B] text-[#E6E0D4]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#2F4F3E]">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-md bg-[#2A4A39] flex items-center justify-center text-[#F5EFE6]">
                <BookOpen className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="font-serif text-lg font-semibold text-[#FAF7F2]">
                Meridian Press
              </span>
            </div>
            <p className="text-xs text-[#C7D0C8] leading-relaxed max-w-xs mb-4">
              Digital business ebooks, operational playbooks, and financial toolkits built for
              companies operating around the world.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#C7D0C8]">Currency:</span>
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-[#FAF7F2] text-[#1E392B] font-semibold'
                      : 'text-[#C7D0C8] hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#FAF7F2] mb-3">
              Catalog
            </h3>
            <ul className="space-y-2 text-xs text-[#C7D0C8]">
              <li>
                <a href="#ebooks" className="hover:text-white transition-colors">
                  Business Ebooks
                </a>
              </li>
              <li>
                <a href="#toolkits" className="hover:text-white transition-colors">
                  Executive Toolkits
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBundle}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Complete Library Bundle
                </button>
              </li>
              <li>
                <a href="#collections" className="hover:text-white transition-colors">
                  2026 Releases
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#FAF7F2] mb-3">
              Licensing
            </h3>
            <ul className="space-y-2 text-xs text-[#C7D0C8]">
              <li>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Purchased Library
                </button>
              </li>
              <li>
                <a href="#story" className="hover:text-white transition-colors">
                  Team &amp; Global Seats
                </a>
              </li>
              <li>
                <a href="#ebooks" className="hover:text-white transition-colors">
                  DRM-Free Formats
                </a>
              </li>
              <li>
                <a href="#story" className="hover:text-white transition-colors">
                  VAT &amp; GST Invoicing
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#FAF7F2] mb-3">
              About
            </h3>
            <ul className="space-y-2 text-xs text-[#C7D0C8]">
              <li>
                <a href="#story" className="hover:text-white transition-colors">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#collections" className="hover:text-white transition-colors">
                  Collections
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPublisher}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Publisher Studio (Upload)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBundle}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Bulk Enterprise Orders
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#FAF7F2] mb-3">
              Let’s Connect
            </h3>
            <ul className="space-y-2.5 text-xs text-[#C7D0C8]">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>hello@meridianpress.co</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>64+ Countries Served</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>London · Singapore · Toronto</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#A8B6AB]">
          <p>© {new Date().getFullYear()} Meridian Press. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>DRM-Free Digital Delivery</span>
            <span>Commercial Licensing Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

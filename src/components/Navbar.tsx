import { BookOpen, Search, ShoppingBag, User } from 'lucide-react';
import { CURRENCIES } from '../data/catalog';
import { CurrencyCode } from '../types/store';

interface NavbarProps {
  cartCount: number;
  libraryCount: number;
  currency: CurrencyCode;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenCart: () => void;
  onOpenLibrary: () => void;
  onOpenPublisher: () => void;
}

export function Navbar({
  cartCount,
  libraryCount,
  currency,
  searchQuery,
  onSearchChange,
  onCurrencyChange,
  onOpenCart,
  onOpenLibrary,
  onOpenPublisher,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-[#1E392B] text-[#F5EFE6] text-[11px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <p className="truncate">
            Instant global delivery in PDF, EPUB &amp; XLSX · Save 30% on the Complete Library
          </p>

          <div className="flex items-center gap-4 shrink-0">
            <label htmlFor="header-currency" className="sr-only">
              Currency
            </label>
            <select
              id="header-currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="bg-transparent text-[#F5EFE6] text-[11px] font-medium cursor-pointer focus-visible:outline-none"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code} className="text-[#222422] bg-[#FAF7F2]">
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenPublisher}
              className="hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer font-medium"
            >
              Backend Studio
            </button>
            <button
              type="button"
              onClick={onOpenLibrary}
              className="hidden sm:inline-block hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              My Library
            </button>
            <a
              href="#footer"
              className="hidden sm:inline-block hover:underline underline-offset-2 whitespace-nowrap shrink-0"
            >
              Help
            </a>
          </div>
        </div>
      </div>

      <div className="bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#EAE2D6]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B] rounded-sm"
          >
            <span className="w-8 h-8 rounded-md bg-[#EFE7DA] border border-[#DFD4C3] flex items-center justify-center text-[#1E392B]">
              <BookOpen className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#222422] whitespace-nowrap">
              Meridian Press
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#4A4B46]"
          >
            <a
              href="#ebooks"
              className="hover:text-[#1E392B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ebooks
            </a>
            <a
              href="#toolkits"
              className="hover:text-[#1E392B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Toolkits
            </a>
            <a
              href="#collections"
              className="hover:text-[#1E392B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Collections
            </a>
            <a
              href="#story"
              className="hover:text-[#1E392B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Our Story
            </a>
            <button
              type="button"
              onClick={onOpenLibrary}
              className="hover:text-[#1E392B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {libraryCount > 0 ? `Library (${libraryCount})` : 'Library'}
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative hidden md:block w-52 xl:w-64">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search ebooks, playbooks..."
                aria-label="Search ebooks and playbooks"
                className="w-full pl-3.5 pr-9 py-1.5 text-xs bg-white border border-[#DED5C8] rounded-full text-[#222422] placeholder:text-[#8A857C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
              />
              <Search
                className="w-3.5 h-3.5 text-[#6E6B63] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
            </div>

            <button
              type="button"
              onClick={onOpenLibrary}
              aria-label="Open purchased library"
              className="p-2 text-[#222422] hover:bg-[#EFE7DA] rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
            >
              <User className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#1E392B] rounded-full hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
            >
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

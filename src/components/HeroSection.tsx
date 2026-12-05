import { BookOpen, Globe, Receipt, Zap } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onPreviewFlagship: () => void;
}

export function HeroSection({ onPreviewFlagship }: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-[#EAE2D6] bg-[#F5EFE6]">
      <div className="relative min-h-[430px] lg:min-h-[490px] flex items-center">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE_URL}
            alt="Sunlit editorial studio desk with business monographs and digital tablet"
            title="Meridian Press Digital Editions"
            className="w-full h-full object-cover object-center lg:object-right"
            fallbackClassName="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F6F0E6] via-[#F6F0E6]/92 to-[#F6F0E6]/25 lg:to-transparent"
          />
        </div>

        <div className="relative z-10 max-w-[1260px] w-full mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="max-w-xl">
            <h1
              className="font-serif text-[#1C1E1C] font-medium tracking-tight leading-[1.08] mb-4"
              style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.6rem)', textWrap: 'balance' }}
            >
              Frameworks. Ideas. Global Playbooks.
            </h1>
            <p className="text-sm sm:text-base text-[#4A4B46] leading-relaxed max-w-[44ch] mb-6">
              Curated business ebooks, financial models, and operational manuals built for modern
              enterprises around the world.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-10">
              <a
                href="#ebooks"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#FAF7F2] bg-[#1E392B] rounded-md hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
              >
                Shop Editions
              </a>
              <button
                type="button"
                onClick={onPreviewFlagship}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-[#1E392B] bg-[#FAF7F2]/90 border border-[#C9BFA9] rounded-md hover:bg-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
              >
                Read Sample
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-lg pt-2">
              <div className="flex flex-col items-start gap-1.5">
                <BookOpen className="w-5 h-5 text-[#4A4B46]" strokeWidth={1.4} />
                <span className="text-[11px] leading-tight text-[#4A4B46]">
                  DRM-free
                  <br />
                  PDF &amp; EPUB
                </span>
              </div>
              <div className="flex flex-col items-start gap-1.5">
                <Globe className="w-5 h-5 text-[#4A4B46]" strokeWidth={1.4} />
                <span className="text-[11px] leading-tight text-[#4A4B46]">
                  Global team
                  <br />
                  seat licensing
                </span>
              </div>
              <div className="flex flex-col items-start gap-1.5">
                <Receipt className="w-5 h-5 text-[#4A4B46]" strokeWidth={1.4} />
                <span className="text-[11px] leading-tight text-[#4A4B46]">
                  VAT-ready
                  <br />
                  B2B invoices
                </span>
              </div>
              <div className="flex flex-col items-start gap-1.5">
                <Zap className="w-5 h-5 text-[#4A4B46]" strokeWidth={1.4} />
                <span className="text-[11px] leading-tight text-[#4A4B46]">
                  Instant global
                  <br />
                  download
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

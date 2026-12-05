export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'SGD';

export type LicenseTier = 'solo' | 'team' | 'enterprise';

export type ProductCategory =
  | 'All Editions'
  | 'Marketing & Sales'
  | 'Entrepreneurship'
  | 'Mindset & Focus'
  | 'Leadership'
  | 'Finance & Money'
  | 'Workbooks & Toolkits';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  label: string;
}

export interface LicenseTierInfo {
  id: LicenseTier;
  name: string;
  seatLabel: string;
  multiplier: number;
  description: string;
}

export interface TableOfContentsChapter {
  number: string;
  title: string;
  pages: string;
}

export interface DigitalProduct {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'All Editions'>;
  shelf: 'ebook' | 'toolkit';
  author: string;
  editionYear: number;
  pages: number;
  formats: string[];
  formatShort: string;
  isbn: string;
  basePriceUsd: number;
  compareAtPriceUsd?: number;
  rating: number;
  imageUrl: string;
  tag?: string;
  summary: string;
  deliverables: string[];
  tableOfContents: TableOfContentsChapter[];
  sampleChapterTitle: string;
  sampleExcerpt: string[];
  isBundle?: boolean;
  hasUploadedFile?: boolean;
  uploadedFileName?: string;
  uploadedFileSize?: number;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  licenseTier: LicenseTier;
  quantity: number;
}

export interface PurchasedOrder {
  orderNumber: string;
  purchasedAt: string;
  companyName: string;
  email: string;
  country: string;
  taxId?: string;
  currency: CurrencyCode;
  totalAmountUsd: number;
  items: {
    productId: string;
    title: string;
    licenseTier: LicenseTier;
    quantity: number;
    unitPriceUsd: number;
    formats: string[];
  }[];
}

export interface EditorialQuote {
  id: string;
  quote: string;
  name: string;
  role: string;
  organization: string;
  city: string;
  outcome: string;
  rating: number;
}

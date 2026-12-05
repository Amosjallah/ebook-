/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { BundleAndProofSection } from './components/BundleAndProofSection';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LibraryModal } from './components/LibraryModal';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { PublisherModal } from './components/PublisherModal';
import { CATALOG_PRODUCTS, COMPLETE_BUNDLE_PRODUCT } from './data/catalog';
import { parseJsonResponse } from './utils/api';
import {
  CartItem,
  CurrencyCode,
  DigitalProduct,
  LicenseTier,
  ProductCategory,
  PurchasedOrder,
} from './types/store';

const CART_STORAGE_KEY = 'meridian_press_cart_v1';
const ORDERS_STORAGE_KEY = 'meridian_press_orders_v1';
const CURRENCY_STORAGE_KEY = 'meridian_press_currency_v1';

export default function App() {
  const [books, setBooks] = useState<DigitalProduct[]>(CATALOG_PRODUCTS);
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      return saved && ['USD', 'EUR', 'GBP', 'JPY', 'SGD'].includes(saved) ? saved : 'USD';
    } catch {
      return 'USD';
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<PurchasedOrder[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PurchasedOrder[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All Editions');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBundleTier] = useState<LicenseTier>('team');

  const [activeProduct, setActiveProduct] = useState<DigitalProduct | null>(null);
  const [activeProductTab, setActiveProductTab] = useState<'overview' | 'sample'>('overview');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isPublisherOpen, setIsPublisherOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/backend' || window.location.hash === '#backend';
  });

  const openPublisherStudio = () => {
    setIsPublisherOpen(true);
    if (typeof window !== 'undefined' && window.location.pathname !== '/backend') {
      window.history.replaceState(null, '', '/backend');
    }
  };

  const closePublisherStudio = () => {
    setIsPublisherOpen(false);
    if (typeof window !== 'undefined' && (window.location.pathname === '/backend' || window.location.hash === '#backend')) {
      window.history.replaceState(null, '', '/');
    }
  };

  useEffect(() => {
    let active = true;
    async function loadStoreData() {
      try {
        const [booksRes, ordersRes] = await Promise.all([
          fetch('/api/books', { credentials: 'same-origin' }),
          fetch('/api/orders', { credentials: 'same-origin' }),
        ]);
        if (booksRes.ok && active) {
          const data = await parseJsonResponse<{ books?: DigitalProduct[] }>(booksRes);
          if (Array.isArray(data.books)) {
            setBooks(data.books);
          }
        }
        if (ordersRes.ok && active) {
          const data = await parseJsonResponse<{ orders?: PurchasedOrder[] }>(ordersRes);
          if (Array.isArray(data.orders) && data.orders.length > 0) {
            setOrders(data.orders);
          }
        }
      } catch {
        // Keep seeded fallback if server is temporarily unavailable
      }
    }
    loadStoreData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return books.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All Editions' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.title.toLowerCase().includes(query) ||
        product.subtitle.toLowerCase().includes(query) ||
        product.author.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }, [books, selectedCategory, searchQuery]);

  const ebooksShelf = useMemo(() => {
    return filteredProducts.filter((p) => p.shelf === 'ebook');
  }, [filteredProducts]);

  const toolkitsShelf = useMemo(() => {
    return filteredProducts.filter((p) => p.shelf === 'toolkit');
  }, [filteredProducts]);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const libraryItemCount = useMemo(
    () => orders.reduce((total, order) => total + order.items.length, 0),
    [orders]
  );

  const handleAddToCart = (product: DigitalProduct, licenseTier: LicenseTier = 'solo') => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.licenseTier === licenseTier
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.licenseTier === licenseTier
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId: product.id, licenseTier, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQty = (productId: string, licenseTier: LicenseTier, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.licenseTier === licenseTier
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, licenseTier: LicenseTier) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.licenseTier === licenseTier))
    );
  };

  const handleCompleteOrder = (order: PurchasedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleOpenProduct = (
    product: DigitalProduct,
    tab: 'overview' | 'sample' = 'overview'
  ) => {
    setActiveProductTab(tab);
    setActiveProduct(product);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All Editions');
    setSearchQuery('');
  };

  const flagshipBook = books[0] ?? CATALOG_PRODUCTS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#222422]">
      <Navbar
        cartCount={cartCount}
        libraryCount={libraryItemCount}
        currency={currency}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCurrencyChange={setCurrency}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onOpenPublisher={openPublisherStudio}
      />

      <main className="flex-1">
        <HeroSection
          onPreviewFlagship={() => handleOpenProduct(flagshipBook, 'sample')}
        />

        <CatalogSection
          ebooks={ebooksShelf}
          toolkits={toolkitsShelf}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onResetFilters={handleResetFilters}
          currency={currency}
          onOpenProduct={(product) => handleOpenProduct(product, 'overview')}
          onQuickAdd={(product) => handleAddToCart(product, 'solo')}
        />

        <BundleAndProofSection
          currency={currency}
          selectedBundleTier={selectedBundleTier}
          onAddBundle={handleAddToCart}
          onInspectBundle={() => handleOpenProduct(COMPLETE_BUNDLE_PRODUCT, 'overview')}
        />
      </main>

      <Footer
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onOpenBundle={() => handleOpenProduct(COMPLETE_BUNDLE_PRODUCT, 'overview')}
        onOpenPublisher={openPublisherStudio}
      />

      <ProductDetailModal
        product={activeProduct}
        currency={currency}
        initialTab={activeProductTab}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        products={books}
        currency={currency}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
      />

      <LibraryModal
        isOpen={isLibraryOpen}
        orders={orders}
        products={books}
        onClose={() => setIsLibraryOpen(false)}
      />

      <PublisherModal
        isOpen={isPublisherOpen}
        books={books}
        orders={orders}
        currency={currency}
        onClose={closePublisherStudio}
        onBookCreated={(newBook) => setBooks((prev) => [newBook, ...prev])}
        onBookUpdated={(updatedBook) =>
          setBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)))
        }
        onBookDeleted={(bookId) => {
          setBooks((prev) => prev.filter((b) => b.id !== bookId));
          setCart((prev) => prev.filter((item) => item.productId !== bookId));
        }}
      />
    </div>
  );
}

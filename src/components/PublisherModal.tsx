import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileUp,
  ImagePlus,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import { CurrencyCode, DigitalProduct, ProductCategory, PurchasedOrder } from '../types/store';
import { parseJsonResponse } from '../utils/api';
import { formatPrice } from '../utils/currency';
import { downloadProductEdition } from '../utils/download';

interface PublisherModalProps {
  isOpen: boolean;
  books: DigitalProduct[];
  orders: PurchasedOrder[];
  currency: CurrencyCode;
  onClose: () => void;
  onBookCreated: (book: DigitalProduct) => void;
  onBookUpdated: (book: DigitalProduct) => void;
  onBookDeleted: (bookId: string) => void;
}

function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PublisherModal({
  isOpen,
  books,
  orders,
  currency,
  onClose,
  onBookCreated,
  onBookUpdated,
  onBookDeleted,
}: PublisherModalProps) {
  const [activeTab, setActiveTab] = useState<'manage' | 'upload' | 'orders'>('manage');
  const [catalogFilter, setCatalogFilter] = useState('');

  // Shared form state for Upload New OR Edit Existing
  const [editingBook, setEditingBook] = useState<DigitalProduct | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'All Editions'>>('Entrepreneurship');
  const [shelf, setShelf] = useState<'ebook' | 'toolkit'>('ebook');
  const [basePriceUsd, setBasePriceUsd] = useState('49');
  const [compareAtPriceUsd, setCompareAtPriceUsd] = useState('');
  const [pages, setPages] = useState('180');
  const [isbn, setIsbn] = useState('');
  const [tag, setTag] = useState('');
  const [formats, setFormats] = useState('PDF, EPUB');
  const [summary, setSummary] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [sampleChapterTitle, setSampleChapterTitle] = useState('');
  const [sampleExcerpt, setSampleExcerpt] = useState('');

  const [bookFile, setBookFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingBook(null);
    setTitle('');
    setSubtitle('');
    setAuthor('');
    setCategory('Entrepreneurship');
    setShelf('ebook');
    setBasePriceUsd('49');
    setCompareAtPriceUsd('');
    setPages('180');
    setIsbn('');
    setTag('');
    setFormats('PDF, EPUB');
    setSummary('');
    setDeliverables('');
    setSampleChapterTitle('');
    setSampleExcerpt('');
    setBookFile(null);
    setCoverFile(null);
  };

  const startEditingBook = (book: DigitalProduct) => {
    setErrorMsg('');
    setSuccessMsg('');
    setEditingBook(book);
    setTitle(book.title);
    setSubtitle(book.subtitle);
    setAuthor(book.author);
    const validSet = PRODUCT_CATEGORIES.filter(
      (c): c is Exclude<ProductCategory, 'All Editions'> => c !== 'All Editions'
    );
    setCategory(validSet.includes(book.category) ? book.category : 'Entrepreneurship');
    setShelf(book.shelf);
    setBasePriceUsd(String(book.basePriceUsd));
    setCompareAtPriceUsd(book.compareAtPriceUsd ? String(book.compareAtPriceUsd) : '');
    setPages(String(book.pages));
    setIsbn(book.isbn);
    setTag(book.tag ?? '');
    setFormats(book.formats.join(', '));
    setSummary(book.summary);
    setDeliverables(book.deliverables.join('\n'));
    setSampleChapterTitle(book.sampleChapterTitle);
    setSampleExcerpt(book.sampleExcerpt.join('\n\n'));
    setBookFile(null);
    setCoverFile(null);
  };

  const handleBookFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setBookFile(file);
    setErrorMsg('');
  };

  const handleCoverFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setCoverFile(file);
    setErrorMsg('');
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!title.trim() || !author.trim() || Number(basePriceUsd) <= 0) {
      setErrorMsg('Please enter a book title, author name, and valid USD price.');
      return;
    }

    if (!editingBook && !bookFile) {
      setErrorMsg('Please attach your digital book file (PDF, EPUB, ZIP, XLSX, DOCX, MD, or TXT).');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('subtitle', subtitle.trim());
      formData.append('author', author.trim());
      formData.append('category', category);
      formData.append('shelf', shelf);
      formData.append('basePriceUsd', basePriceUsd);
      formData.append('compareAtPriceUsd', compareAtPriceUsd.trim());
      formData.append('pages', pages || '120');
      formData.append('isbn', isbn.trim());
      formData.append('tag', tag.trim());
      formData.append('formats', formats.trim());
      formData.append('summary', summary.trim());
      formData.append('deliverables', deliverables.trim());
      formData.append('sampleChapterTitle', sampleChapterTitle.trim());
      formData.append('sampleExcerpt', sampleExcerpt.trim());
      if (bookFile) formData.append('bookFile', bookFile);
      if (coverFile) formData.append('coverFile', coverFile);

      if (editingBook) {
        const response = await fetch(`/api/books/${encodeURIComponent(editingBook.id)}/update`, {
          method: 'POST',
          credentials: 'same-origin',
          body: formData,
        });
        const payload = await parseJsonResponse<{ book?: DigitalProduct; error?: string }>(response);
        if (!response.ok || !payload.book) {
          throw new Error(payload.error || 'Could not update product.');
        }
        onBookUpdated(payload.book);
        setSuccessMsg(`Saved changes to “${payload.book.title}”.`);
        resetForm();
        setActiveTab('manage');
      } else {
        const response = await fetch('/api/books', {
          method: 'POST',
          credentials: 'same-origin',
          body: formData,
        });
        const payload = await parseJsonResponse<{ book?: DigitalProduct; error?: string }>(response);
        if (!response.ok || !payload.book) {
          throw new Error(payload.error || 'Failed to upload book.');
        }
        onBookCreated(payload.book);
        resetForm();
        setSuccessMsg(`“${payload.book.title}” is now live in your catalog and ready for sale.`);
        setActiveTab('manage');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBook = async (book: DigitalProduct) => {
    setBusyId(book.id);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const response = await fetch(`/api/books/${encodeURIComponent(book.id)}/delete`, {
        method: 'POST',
        credentials: 'same-origin',
      });
      const payload = await parseJsonResponse<{ ok?: boolean; error?: string }>(response);
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to remove book.');
      }
      onBookDeleted(book.id);
      if (editingBook?.id === book.id) {
        resetForm();
      }
      setSuccessMsg(`Removed “${book.title}” from the storefront.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const editableCategories = PRODUCT_CATEGORIES.filter(
    (c): c is Exclude<ProductCategory, 'All Editions'> => c !== 'All Editions'
  );

  const filteredBooks = books.filter((b) => {
    const q = catalogFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  });

  const showEditorForm = activeTab === 'upload' || editingBook !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1E1C]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publisher-studio-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border border-[#E4DDD0] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#E4DDD0] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="publisher-studio-title" className="font-serif text-xl font-medium text-[#222422]">
              Backend Catalog &amp; Publisher Studio
            </h2>
            <p className="text-xs text-[#5D5E58]">
              Edit existing products, replace ebook files or covers, and publish new editions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#EFE7DA] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setEditingBook(null);
                  setActiveTab('manage');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  activeTab === 'manage' && !editingBook
                    ? 'bg-[#FAF7F2] text-[#222422] shadow-xs'
                    : 'text-[#5D5E58] hover:text-[#222422]'
                }`}
              >
                Existing Products ({books.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setErrorMsg('');
                  setSuccessMsg('');
                  setActiveTab('upload');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'upload' && !editingBook
                    ? 'bg-[#FAF7F2] text-[#222422] shadow-xs'
                    : 'text-[#5D5E58] hover:text-[#222422]'
                }`}
              >
                Upload New
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingBook(null);
                  setActiveTab('orders');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  activeTab === 'orders'
                    ? 'bg-[#FAF7F2] text-[#222422] shadow-xs'
                    : 'text-[#5D5E58] hover:text-[#222422]'
                }`}
              >
                Orders ({orders.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close backend studio"
              className="p-2 text-[#5D5E58] hover:text-[#222422] hover:bg-[#EFE7DA] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-lg bg-[#FDF2F2] border border-[#F5C2C2] text-xs font-medium text-[#991B1B]"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#1E392B] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMsg('')}
                className="text-xs underline underline-offset-2 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {showEditorForm ? (
            <form onSubmit={handleFormSubmit} className="space-y-6">
              {editingBook && (
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E4DDD0]">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setActiveTab('manage');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E392B] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Existing Products</span>
                  </button>
                  <span className="font-mono text-xs text-[#5D5E58]">
                    Editing: {editingBook.id}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-[#C9BFA9] rounded-xl bg-[#EFE7DA]/40 hover:bg-[#EFE7DA]/80 transition-colors cursor-pointer text-center">
                  <FileUp className="w-6 h-6 text-[#1E392B] mb-2" strokeWidth={1.6} />
                  <span className="text-xs font-semibold text-[#222422]">
                    {bookFile
                      ? bookFile.name
                      : editingBook
                        ? editingBook.hasUploadedFile
                          ? `Replace File (${editingBook.uploadedFileName})`
                          : 'Attach Digital Ebook File (Optional)'
                        : 'Select Digital Ebook File *'}
                  </span>
                  <span className="text-[11px] text-[#5D5E58] mt-1">
                    {bookFile
                      ? `${formatBytes(bookFile.size)} selected`
                      : 'PDF, EPUB, ZIP, XLSX, DOCX, MD, or TXT (max 30 MB)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.epub,.zip,.xlsx,.xls,.docx,.doc,.md,.txt,.csv"
                    onChange={handleBookFileChange}
                    className="sr-only"
                  />
                </label>

                <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-[#C9BFA9] rounded-xl bg-[#EFE7DA]/40 hover:bg-[#EFE7DA]/80 transition-colors cursor-pointer text-center">
                  {coverPreviewUrl ? (
                    <img
                      src={coverPreviewUrl}
                      alt="New cover preview"
                      className="w-14 h-18 object-cover rounded border border-[#D4CBB9] mb-2"
                    />
                  ) : editingBook?.imageUrl ? (
                    <img
                      src={editingBook.imageUrl}
                      alt={editingBook.title}
                      className="w-14 h-18 object-cover rounded border border-[#D4CBB9] mb-2"
                    />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-[#1E392B] mb-2" strokeWidth={1.6} />
                  )}
                  <span className="text-xs font-semibold text-[#222422]">
                    {coverFile
                      ? coverFile.name
                      : editingBook
                        ? 'Replace Cover Image (Optional)'
                        : 'Select Cover Image (Optional)'}
                  </span>
                  <span className="text-[11px] text-[#5D5E58] mt-1">
                    {coverFile
                      ? `${formatBytes(coverFile.size)} selected`
                      : 'JPG, PNG, or WEBP (3:4 portrait recommended)'}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleCoverFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pub-title" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Book Title *
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Global B2B Pricing Playbook"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-author" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Author / Editorial Team *
                  </label>
                  <input
                    id="pub-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Amos Jusu"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pub-subtitle" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Subtitle
                  </label>
                  <input
                    id="pub-subtitle"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="One-line commercial hook shown on catalog cards"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-category" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Category
                  </label>
                  <select
                    id="pub-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<ProductCategory, 'All Editions'>)
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  >
                    {editableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pub-shelf" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Storefront Shelf
                  </label>
                  <select
                    id="pub-shelf"
                    value={shelf}
                    onChange={(e) => setShelf(e.target.value as 'ebook' | 'toolkit')}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  >
                    <option value="ebook">Best Selling Ebooks</option>
                    <option value="toolkit">Playbooks &amp; Executive Toolkits</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pub-price" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Price (USD, 1 Seat) *
                  </label>
                  <input
                    id="pub-price"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={basePriceUsd}
                    onChange={(e) => setBasePriceUsd(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-compare" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Compare-At List Price (USD, Optional)
                  </label>
                  <input
                    id="pub-compare"
                    type="number"
                    min="1"
                    step="1"
                    value={compareAtPriceUsd}
                    onChange={(e) => setCompareAtPriceUsd(e.target.value)}
                    placeholder="Leave blank to clear"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-pages" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Page Count
                  </label>
                  <input
                    id="pub-pages"
                    type="number"
                    min="1"
                    value={pages}
                    onChange={(e) => setPages(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-formats" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Formats (comma-separated)
                  </label>
                  <input
                    id="pub-formats"
                    type="text"
                    value={formats}
                    onChange={(e) => setFormats(e.target.value)}
                    placeholder="PDF, EPUB, XLSX Models"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-isbn" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    ISBN
                  </label>
                  <input
                    id="pub-isbn"
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="Auto-assigned if blank"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div>
                  <label htmlFor="pub-tag" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Editorial Tag (Optional)
                  </label>
                  <input
                    id="pub-tag"
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g. Bestseller, New Edition"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pub-summary" className="block text-xs font-medium text-[#4A4B46] mb-1">
                  Description &amp; Executive Overview
                </label>
                <textarea
                  id="pub-summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe the business problem this edition solves and who it is written for..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pub-deliverables" className="block text-xs font-medium text-[#4A4B46] mb-1">
                    Included Deliverables (1 per line)
                  </label>
                  <textarea
                    id="pub-deliverables"
                    rows={3}
                    value={deliverables}
                    onChange={(e) => setDeliverables(e.target.value)}
                    placeholder={'220-page searchable PDF edition\nEditable financial workbook (.xlsx)'}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <label htmlFor="pub-sample-title" className="block text-xs font-medium text-[#4A4B46] mb-1">
                      Sample Chapter Heading
                    </label>
                    <input
                      id="pub-sample-title"
                      type="text"
                      value={sampleChapterTitle}
                      onChange={(e) => setSampleChapterTitle(e.target.value)}
                      placeholder="Chapter 1: Executive Overview"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pub-excerpt" className="block text-xs font-medium text-[#4A4B46] mb-1">
                      Sample Chapter Excerpt (separate paragraphs with a blank line)
                    </label>
                    <textarea
                      id="pub-excerpt"
                      rows={3}
                      value={sampleExcerpt}
                      onChange={(e) => setSampleExcerpt(e.target.value)}
                      placeholder="Paste preview paragraphs buyers can read before purchasing..."
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4DDD0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    if (editingBook) setActiveTab('manage');
                  }}
                  className="px-4 py-2.5 text-xs font-medium text-[#4A4B46] hover:text-[#222422] cursor-pointer"
                >
                  {editingBook ? 'Cancel Edit' : 'Clear Form'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? 'Saving...'
                      : editingBook
                        ? 'Save Product Changes'
                        : 'Publish Digital Edition'}
                  </span>
                </button>
              </div>
            </form>
          ) : activeTab === 'manage' ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    className="w-3.5 h-3.5 text-[#6E6B63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <input
                    type="search"
                    value={catalogFilter}
                    onChange={(e) => setCatalogFilter(e.target.value)}
                    placeholder="Filter existing products..."
                    aria-label="Filter existing products"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#D4CBB9] rounded-lg text-[#222422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E392B]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setActiveTab('upload');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FAF7F2] bg-[#1E392B] rounded-lg hover:bg-[#284B39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload New Book</span>
                </button>
              </div>

              <div className="space-y-3">
                {filteredBooks.map((book) => (
                  <div
                    key={book.id}
                    className="p-4 border border-[#E4DDD0] rounded-xl bg-white/75 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={book.imageUrl}
                        alt={book.title}
                        className="w-12 h-16 object-cover rounded border border-[#E4DDD0] bg-[#EFE7DA] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#222422] truncate">{book.title}</p>
                        <p className="text-xs text-[#5D5E58] truncate">
                          {book.author} · {book.category} ·{' '}
                          {book.shelf === 'toolkit' ? 'Toolkits Shelf' : 'Ebooks Shelf'} ·{' '}
                          {book.pages} pp.
                        </p>
                        <p className="text-[11px] text-[#1E392B] mt-0.5">
                          {book.hasUploadedFile
                            ? `File attached: ${book.uploadedFileName} (${formatBytes(book.uploadedFileSize)})`
                            : 'Default dossier file (.md) — click Edit to attach PDF/EPUB'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs font-semibold text-[#222422] tabular-nums mr-1">
                        {formatPrice(book.basePriceUsd, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditingBook(book)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E392B] border border-[#C9BFA9] bg-[#FAF7F2] rounded-lg hover:bg-[#EFE7DA] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadProductEdition(book, 'solo', 'Publisher Verification')}
                        title="Test download"
                        aria-label={`Download ${book.title}`}
                        className="p-2 text-[#5D5E58] hover:text-[#1E392B] hover:bg-[#EFE7DA] rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === book.id}
                        onClick={() => handleDeleteBook(book)}
                        title="Delete edition"
                        aria-label={`Delete ${book.title}`}
                        className="p-2 text-[#78716C] hover:text-[#991B1B] hover:bg-[#FDF2F2] rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              {orders.length === 0 ? (
                <div className="py-12 text-center border border-[#E4DDD0] rounded-xl bg-[#EFE7DA]/30">
                  <p className="font-serif text-base text-[#222422] mb-1">No customer orders yet</p>
                  <p className="text-xs text-[#5D5E58]">
                    Completed B2B checkouts will appear here with company details and VAT numbers.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.orderNumber}
                      className="p-4 border border-[#E4DDD0] rounded-xl bg-white/70 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#222422]">
                          {order.orderNumber} · {order.companyName}
                        </p>
                        <p className="text-xs text-[#5D5E58] mt-0.5">
                          {order.email} · {order.country}
                          {order.taxId ? ` · VAT ${order.taxId}` : ''}
                        </p>
                        <p className="text-xs text-[#4A4B46] mt-1">
                          {order.items.map((i) => `${i.title} (x${i.quantity})`).join(', ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-sm font-semibold text-[#1E392B] tabular-nums">
                          {formatPrice(order.totalAmountUsd, order.currency)}
                        </span>
                        <span className="block text-[11px] text-[#5D5E58]">
                          {new Date(order.purchasedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

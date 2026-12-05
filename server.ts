import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { CATALOG_PRODUCTS, COMPLETE_BUNDLE_PRODUCT, LICENSE_TIERS } from './src/data/catalog.ts';
import type { DigitalProduct, LicenseTier, ProductCategory, PurchasedOrder } from './src/types/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.APP_PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'catalog-store.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const BOOKS_DIR = path.join(UPLOADS_DIR, 'books');
const COVERS_DIR = path.join(UPLOADS_DIR, 'covers');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(BOOKS_DIR, { recursive: true });
fs.mkdirSync(COVERS_DIR, { recursive: true });

interface StoredBook extends DigitalProduct {
  fileStorageName?: string;
  coverStorageName?: string;
  uploadedFileMime?: string;
}

interface CatalogStoreData {
  books: StoredBook[];
  orders: PurchasedOrder[];
}

const BOOK_EXTENSIONS = new Set([
  '.pdf',
  '.epub',
  '.zip',
  '.xlsx',
  '.xls',
  '.docx',
  '.doc',
  '.md',
  '.txt',
  '.csv',
]);

const COVER_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function sanitizeFilename(originalName: string): string {
  const base = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '-');
  return base || 'file';
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `edition-${Date.now()}`
  );
}

let writeLock: Promise<void> = Promise.resolve();

async function ensureStore(): Promise<CatalogStoreData> {
  try {
    const raw = await fsp.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CatalogStoreData>;
    return {
      books: Array.isArray(parsed.books) ? parsed.books : [...CATALOG_PRODUCTS],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    const initial: CatalogStoreData = {
      books: CATALOG_PRODUCTS.map((b) => ({ ...b })),
      orders: [],
    };
    await fsp.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

async function mutateStore<T>(fn: (data: CatalogStoreData) => T | Promise<T>): Promise<T> {
  const previous = writeLock;
  let release!: () => void;
  writeLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    const data = await ensureStore();
    const result = await fn(data);
    await fsp.writeFile(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
    return result;
  } finally {
    release();
  }
}

function toPublicBook(book: StoredBook): DigitalProduct {
  const { fileStorageName, coverStorageName, uploadedFileMime, ...rest } = book;
  void coverStorageName;
  void uploadedFileMime;
  return {
    ...rest,
    hasUploadedFile: Boolean(fileStorageName),
  };
}

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'coverFile') {
      cb(null, COVERS_DIR);
    } else {
      cb(null, BOOKS_DIR);
    }
  },
  filename: (_req, file, cb) => {
    const safe = sanitizeFilename(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 30 * 1024 * 1024, // 30 MB per uploaded book file (within proxy 32M limit)
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.fieldname === 'bookFile') {
      if (!BOOK_EXTENSIONS.has(ext)) {
        cb(
          new Error(
            'Unsupported ebook file format. Upload PDF, EPUB, ZIP, XLSX, DOCX, MD, or TXT.'
          )
        );
        return;
      }
      cb(null, true);
      return;
    }
    if (file.fieldname === 'coverFile') {
      if (!COVER_EXTENSIONS.has(ext)) {
        cb(new Error('Unsupported cover image format. Upload JPG, PNG, or WEBP.'));
        return;
      }
      cb(null, true);
      return;
    }
    cb(new Error('Unexpected upload field.'));
  },
});

const uploadBookFields = upload.fields([
  { name: 'bookFile', maxCount: 1 },
  { name: 'coverFile', maxCount: 1 },
]);

function buildDossierContent(
  product: DigitalProduct,
  licenseTier: LicenseTier,
  companyName?: string
): string {
  const tierInfo = LICENSE_TIERS[licenseTier] ?? LICENSE_TIERS.solo;
  const licensee = companyName?.trim() || 'Authorized Business Licensee';
  const tocLines = product.tableOfContents
    .map((ch) => `  ${ch.number}. ${ch.title} (${ch.pages})`)
    .join('\n');
  const deliverablesLines = product.deliverables.map((d) => `  - ${d}`).join('\n');
  const excerptLines = product.sampleExcerpt.join('\n\n');

  return [
    'MERIDIAN PRESS — DIGITAL BUSINESS EDITION',
    '============================================================',
    `Title:        ${product.title}`,
    `Subtitle:     ${product.subtitle}`,
    `Author:       ${product.author}`,
    `ISBN:         ${product.isbn}`,
    `Edition Year: ${product.editionYear}`,
    `Pages:        ${product.pages}`,
    `Formats:      ${product.formats.join(', ')}`,
    '',
    'LICENSE CERTIFICATE',
    '------------------------------------------------------------',
    `Licensee:     ${licensee}`,
    `License Tier: ${tierInfo.name} (${tierInfo.seatLabel})`,
    `Terms:        ${tierInfo.description}`,
    '',
    'EXECUTIVE OVERVIEW',
    '------------------------------------------------------------',
    product.summary,
    '',
    'INCLUDED DELIVERABLES',
    '------------------------------------------------------------',
    deliverablesLines,
    '',
    'TABLE OF CONTENTS',
    '------------------------------------------------------------',
    tocLines,
    '',
    product.sampleChapterTitle.toUpperCase(),
    '------------------------------------------------------------',
    excerptLines,
    '',
    '============================================================',
    'Published by Meridian Press · Global Digital Licensing',
  ].join('\n');
}

async function safeUnlink(filePath: string) {
  try {
    await fsp.unlink(filePath);
  } catch {
    // File may already be absent
  }
}

async function startServer() {
  await ensureStore();

  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.use('/uploads/covers', express.static(COVERS_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/books', async (_req, res, next) => {
    try {
      const store = await ensureStore();
      res.json({
        books: store.books.map(toPublicBook),
        ordersCount: store.orders.length,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/books', uploadBookFields, async (req, res, next) => {
    try {
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const bookFile = files?.bookFile?.[0];
      const coverFile = files?.coverFile?.[0];

      const body = req.body as Record<string, string | undefined>;
      const title = (body.title ?? '').trim();
      const author = (body.author ?? '').trim();
      const rawPrice = Number(body.basePriceUsd);

      if (!title || !author || !Number.isFinite(rawPrice) || rawPrice <= 0) {
        if (bookFile) await safeUnlink(bookFile.path);
        if (coverFile) await safeUnlink(coverFile.path);
        res.status(400).json({
          error: 'Title, author, and a valid positive USD price are required.',
        });
        return;
      }

      const validCategories: Exclude<ProductCategory, 'All Editions'>[] = [
        'Marketing & Sales',
        'Entrepreneurship',
        'Mindset & Focus',
        'Leadership',
        'Finance & Money',
        'Workbooks & Toolkits',
      ];
      const category = validCategories.includes(
        body.category as Exclude<ProductCategory, 'All Editions'>
      )
        ? (body.category as Exclude<ProductCategory, 'All Editions'>)
        : 'Entrepreneurship';

      const shelf = body.shelf === 'toolkit' ? 'toolkit' : 'ebook';
      const pages = Math.max(1, Math.round(Number(body.pages) || 120));
      const compareAtRaw = Number(body.compareAtPriceUsd);
      const compareAtPriceUsd =
        Number.isFinite(compareAtRaw) && compareAtRaw > rawPrice
          ? Math.round(compareAtRaw)
          : undefined;

      const uploadedExt = bookFile
        ? path.extname(bookFile.originalname).replace('.', '').toUpperCase()
        : '';

      const rawFormats = (body.formats ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const formats =
        rawFormats.length > 0
          ? rawFormats
          : uploadedExt
            ? [uploadedExt, 'PDF']
            : ['PDF', 'EPUB'];

      const deliverables = (body.deliverables ?? '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const sampleExcerpt = (body.sampleExcerpt ?? '')
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);

      const id = `${slugify(title)}-${Date.now().toString(36)}`;
      const fallbackCover =
        shelf === 'toolkit'
          ? '/src/assets/images/book_operating_rhythm_1795049476872.jpg'
          : '/src/assets/images/book_treasury_fx_1795049475049.jpg';

      const newBook: StoredBook = {
        id,
        slug: slugify(title),
        title,
        subtitle:
          (body.subtitle ?? '').trim() ||
          `Digital business edition by ${author}.`,
        category,
        shelf,
        author,
        editionYear: Number(body.editionYear) || new Date().getFullYear(),
        pages,
        formats,
        formatShort: `${formats.slice(0, 2).join(' · ')} · ${pages} pp.`,
        isbn: (body.isbn ?? '').trim() || `978-1-964012-${Math.floor(10 + Math.random() * 89)}-${Math.floor(Math.random() * 9)}`,
        basePriceUsd: Math.round(rawPrice),
        compareAtPriceUsd,
        rating: 5.0,
        imageUrl: coverFile ? `/uploads/covers/${coverFile.filename}` : fallbackCover,
        tag: (body.tag ?? '').trim() || 'New Upload',
        summary:
          (body.summary ?? '').trim() ||
          `Practical business monograph authored by ${author}, available for immediate multi-seat digital delivery.`,
        deliverables:
          deliverables.length > 0
            ? deliverables
            : [
                `${formats.join(' / ')} full digital edition (${pages} pages)`,
                'DRM-free commercial licensing across desktop, tablet, and e-reader devices',
              ],
        tableOfContents: [
          { number: '01', title: 'Executive Framework & Core Principles', pages: `pp. 1–${Math.max(15, Math.round(pages * 0.35))}` },
          { number: '02', title: 'Operating Models & Cross-Border Execution', pages: `pp. ${Math.max(16, Math.round(pages * 0.35) + 1)}–${Math.max(30, Math.round(pages * 0.72))}` },
          { number: '03', title: 'Implementation Checklists & Governance', pages: `pp. ${Math.max(31, Math.round(pages * 0.72) + 1)}–${pages}` },
        ],
        sampleChapterTitle:
          (body.sampleChapterTitle ?? '').trim() || 'Chapter 1: Executive Overview',
        sampleExcerpt:
          sampleExcerpt.length > 0
            ? sampleExcerpt
            : [
                `${title} outlines a clear, repeatable methodology for modern business leaders scaling operations across global markets.`,
              ],
        fileStorageName: bookFile?.filename,
        coverStorageName: coverFile?.filename,
        uploadedFileName: bookFile?.originalname,
        uploadedFileSize: bookFile?.size,
        uploadedFileMime: bookFile?.mimetype,
        createdAt: new Date().toISOString(),
      };

      await mutateStore((data) => {
        data.books.unshift(newBook);
      });

      res.status(201).json({ book: toPublicBook(newBook) });
    } catch (err) {
      next(err);
    }
  });

  const updateBookHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookId = req.params.id;
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const bookFile = files?.bookFile?.[0];
      const coverFile = files?.coverFile?.[0];
      const body = req.body as Record<string, unknown>;

      const validCategories: Exclude<ProductCategory, 'All Editions'>[] = [
        'Marketing & Sales',
        'Entrepreneurship',
        'Mindset & Focus',
        'Leadership',
        'Finance & Money',
        'Workbooks & Toolkits',
      ];

      const updated = await mutateStore(async (data) => {
        const idx = data.books.findIndex((b) => b.id === bookId);
        if (idx === -1) return null;
        const current = data.books[idx];

        if (bookFile && current.fileStorageName) {
          await safeUnlink(path.join(BOOKS_DIR, current.fileStorageName));
        }
        if (coverFile && current.coverStorageName) {
          await safeUnlink(path.join(COVERS_DIR, current.coverStorageName));
        }

        const nextPrice =
          body.basePriceUsd !== undefined && Number(body.basePriceUsd) > 0
            ? Math.round(Number(body.basePriceUsd))
            : current.basePriceUsd;

        let nextCompareAt = current.compareAtPriceUsd;
        if (body.compareAtPriceUsd !== undefined) {
          const rawCompare = String(body.compareAtPriceUsd).trim();
          if (rawCompare === '') {
            nextCompareAt = undefined;
          } else {
            const parsedCompare = Number(rawCompare);
            nextCompareAt =
              Number.isFinite(parsedCompare) && parsedCompare > nextPrice
                ? Math.round(parsedCompare)
                : undefined;
          }
        }

        const nextPages =
          body.pages !== undefined && Number(body.pages) > 0
            ? Math.round(Number(body.pages))
            : current.pages;

        const nextCategory =
          typeof body.category === 'string' &&
          validCategories.includes(body.category as Exclude<ProductCategory, 'All Editions'>)
            ? (body.category as Exclude<ProductCategory, 'All Editions'>)
            : current.category;

        const nextShelf =
          body.shelf === 'toolkit' || body.shelf === 'ebook' ? body.shelf : current.shelf;

        const nextFormats =
          typeof body.formats === 'string' && body.formats.trim()
            ? body.formats
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : current.formats;

        const nextDeliverables =
          typeof body.deliverables === 'string'
            ? body.deliverables
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            : current.deliverables;

        const nextExcerpt =
          typeof body.sampleExcerpt === 'string'
            ? body.sampleExcerpt
                .split(/\n{2,}/)
                .map((s) => s.trim())
                .filter(Boolean)
            : current.sampleExcerpt;

        const nextBook: StoredBook = {
          ...current,
          title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : current.title,
          subtitle:
            typeof body.subtitle === 'string' && body.subtitle.trim()
              ? body.subtitle.trim()
              : current.subtitle,
          author:
            typeof body.author === 'string' && body.author.trim() ? body.author.trim() : current.author,
          category: nextCategory,
          shelf: nextShelf,
          basePriceUsd: nextPrice,
          compareAtPriceUsd: nextCompareAt,
          pages: nextPages,
          formats: nextFormats.length > 0 ? nextFormats : current.formats,
          formatShort: `${(nextFormats.length > 0 ? nextFormats : current.formats).slice(0, 2).join(' · ')} · ${nextPages} pp.`,
          isbn: typeof body.isbn === 'string' && body.isbn.trim() ? body.isbn.trim() : current.isbn,
          tag: typeof body.tag === 'string' ? body.tag.trim() || undefined : current.tag,
          summary:
            typeof body.summary === 'string' && body.summary.trim()
              ? body.summary.trim()
              : current.summary,
          deliverables: nextDeliverables.length > 0 ? nextDeliverables : current.deliverables,
          sampleChapterTitle:
            typeof body.sampleChapterTitle === 'string' && body.sampleChapterTitle.trim()
              ? body.sampleChapterTitle.trim()
              : current.sampleChapterTitle,
          sampleExcerpt: nextExcerpt.length > 0 ? nextExcerpt : current.sampleExcerpt,
          imageUrl: coverFile ? `/uploads/covers/${coverFile.filename}` : current.imageUrl,
          fileStorageName: bookFile ? bookFile.filename : current.fileStorageName,
          coverStorageName: coverFile ? coverFile.filename : current.coverStorageName,
          uploadedFileName: bookFile ? bookFile.originalname : current.uploadedFileName,
          uploadedFileSize: bookFile ? bookFile.size : current.uploadedFileSize,
          uploadedFileMime: bookFile ? bookFile.mimetype : current.uploadedFileMime,
        };

        data.books[idx] = nextBook;
        return toPublicBook(nextBook);
      });

      if (!updated) {
        if (bookFile) await safeUnlink(bookFile.path);
        if (coverFile) await safeUnlink(coverFile.path);
        res.status(404).json({ error: 'Book not found.' });
        return;
      }

      res.json({ book: updated });
    } catch (err) {
      next(err);
    }
  };

  app.patch('/api/books/:id', uploadBookFields, updateBookHandler);
  app.post('/api/books/:id/update', uploadBookFields, updateBookHandler);

  const deleteBookHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookId = req.params.id;
      const removed = await mutateStore(async (data) => {
        const idx = data.books.findIndex((b) => b.id === bookId);
        if (idx === -1) return null;
        const [target] = data.books.splice(idx, 1);
        if (target.fileStorageName) {
          await safeUnlink(path.join(BOOKS_DIR, target.fileStorageName));
        }
        if (target.coverStorageName) {
          await safeUnlink(path.join(COVERS_DIR, target.coverStorageName));
        }
        return target;
      });

      if (!removed) {
        res.status(404).json({ error: 'Book not found.' });
        return;
      }
      res.json({ ok: true, id: bookId });
    } catch (err) {
      next(err);
    }
  };

  app.delete('/api/books/:id', deleteBookHandler);
  app.post('/api/books/:id/delete', deleteBookHandler);

  app.get('/api/books/:id/download', async (req, res, next) => {
    try {
      const bookId = req.params.id;
      const tierParam = (req.query.tier as LicenseTier | undefined) ?? 'solo';
      const companyParam = typeof req.query.company === 'string' ? req.query.company : undefined;

      const store = await ensureStore();
      const found: StoredBook | undefined =
        bookId === COMPLETE_BUNDLE_PRODUCT.id
          ? { ...COMPLETE_BUNDLE_PRODUCT }
          : store.books.find((b) => b.id === bookId);

      if (!found) {
        res.status(404).json({ error: 'Requested digital edition was not found.' });
        return;
      }

      if (found.fileStorageName) {
        const filePath = path.join(BOOKS_DIR, found.fileStorageName);
        if (fs.existsSync(filePath)) {
          const downloadName = found.uploadedFileName || `${found.slug}.pdf`;
          res.download(filePath, downloadName);
          return;
        }
      }

      const content = buildDossierContent(found, tierParam, companyParam);
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${found.slug}-${tierParam}-edition.md"`
      );
      res.send(content);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/orders', async (_req, res, next) => {
    try {
      const store = await ensureStore();
      res.json({ orders: store.orders });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/orders', async (req, res, next) => {
    try {
      const body = req.body as Partial<PurchasedOrder>;
      if (!body.companyName || !body.email || !Array.isArray(body.items) || body.items.length === 0) {
        res.status(400).json({ error: 'Invalid order details.' });
        return;
      }

      const order: PurchasedOrder = {
        orderNumber: `MP-${Math.floor(100000 + Math.random() * 900000)}`,
        purchasedAt: new Date().toISOString(),
        companyName: body.companyName.trim(),
        email: body.email.trim(),
        country: (body.country ?? 'Global').trim(),
        taxId: body.taxId?.trim() || undefined,
        currency: body.currency ?? 'USD',
        totalAmountUsd: Number(body.totalAmountUsd) || 0,
        items: body.items,
      };

      await mutateStore((data) => {
        data.orders.unshift(order);
      });

      res.status(201).json({ order });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.status(400).json({ error: err.message || 'Server request failed.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Press server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Meridian Press server:', err);
  process.exit(1);
});

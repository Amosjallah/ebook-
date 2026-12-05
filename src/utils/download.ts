import { LICENSE_TIERS } from '../data/catalog';
import { DigitalProduct, LicenseTier, PurchasedOrder } from '../types/store';
import { formatPrice } from './currency';

function triggerTextDownload(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadProductEdition(
  product: DigitalProduct,
  licenseTier: LicenseTier,
  companyName?: string
) {
  const params = new URLSearchParams({
    tier: licenseTier,
    company: companyName?.trim() || 'Authorized Business Licensee',
  });

  const anchor = document.createElement('a');
  anchor.href = `/api/books/${encodeURIComponent(product.id)}/download?${params.toString()}`;
  anchor.download = product.uploadedFileName || `${product.slug}-${licenseTier}-edition.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function downloadOrderInvoice(order: PurchasedOrder) {
  const lines = order.items
    .map((item) => {
      const tier = LICENSE_TIERS[item.licenseTier];
      const lineTotal = item.unitPriceUsd * item.quantity;
      return `  - ${item.title} [${tier.name} · ${tier.seatLabel}] x${item.quantity} — ${formatPrice(lineTotal, order.currency)}`;
    })
    .join('\n');

  const invoiceText = [
    `MERIDIAN PRESS — COMMERCIAL TAX INVOICE & LICENSE RECEIPT`,
    `============================================================`,
    `Order Number:   ${order.orderNumber}`,
    `Date Issued:    ${new Date(order.purchasedAt).toUTCString()}`,
    `Billing Entity: ${order.companyName}`,
    `Delivery Email: ${order.email}`,
    `Jurisdiction:   ${order.country}`,
    `VAT / Tax ID:   ${order.taxId || 'Not provided'}`,
    ``,
    `LINE ITEMS`,
    `------------------------------------------------------------`,
    lines,
    ``,
    `TOTAL PAID (${order.currency}): ${formatPrice(order.totalAmountUsd, order.currency)}`,
    `Status: PAID — Instant Digital Delivery Enabled`,
    `============================================================`,
  ].join('\n');

  triggerTextDownload(`Meridian-Press-Invoice-${order.orderNumber}.txt`, invoiceText, 'text/plain;charset=utf-8');
}

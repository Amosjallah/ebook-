import { CURRENCIES, LICENSE_TIERS } from '../data/catalog';
import { CurrencyCode, LicenseTier } from '../types/store';

export function getUnitPriceUsd(basePriceUsd: number, tier: LicenseTier): number {
  const multiplier = LICENSE_TIERS[tier]?.multiplier ?? 1;
  return Math.round(basePriceUsd * multiplier);
}

export function formatPrice(amountUsd: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = amountUsd * cfg.rate;

  if (currency === 'JPY') {
    const rounded = Math.round(converted / 100) * 100;
    return `${cfg.symbol}${rounded.toLocaleString('en-US')}`;
  }

  return `${cfg.symbol}${Math.round(converted).toLocaleString('en-US')}`;
}

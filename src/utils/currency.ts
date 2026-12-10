export const DEFAULT_BASE_CURRENCY = 'JOD';

const THREE_DECIMAL_CURRENCIES = new Set(['JOD', 'KWD', 'BHD', 'OMR', 'TND', 'IQD', 'LYD']);

export function currencyDecimals(currency: string = DEFAULT_BASE_CURRENCY): number {
  return THREE_DECIMAL_CURRENCIES.has(currency.toUpperCase()) ? 3 : 2;
}

export function roundMoney(amount: number, currency: string = DEFAULT_BASE_CURRENCY): number {
  const decimals = currencyDecimals(currency);
  const factor = Math.pow(10, decimals);
  return Math.round((Number(amount) || 0) * factor) / factor;
}

export function formatMoney(
  amount: number | undefined | null,
  currency: string = DEFAULT_BASE_CURRENCY,
  rate: number = 1
): string {
  const decimals = currencyDecimals(currency);
  const converted = (Number(amount) || 0) * (Number(rate) || 1);
  return `${converted.toFixed(decimals)} ${currency.toUpperCase()}`;
}

export function calcDiscountPercent(price?: number, salePrice?: number): number {
  if (!price || !salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

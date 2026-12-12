import { useSettingsStore } from '../store/useSettingsStore';
import { currencyDecimals, formatMoney } from '../utils/currency';

export function useMoney() {
  const arabic = useSettingsStore((s) => s.direction === 'rtl');
  return (amount: number | undefined | null, currency = 'JOD', rate = 1) => {
    if (!arabic) return formatMoney(amount, currency, rate);
    const digits = currencyDecimals(currency);
    const value = Number(amount || 0) * rate;
    return new Intl.NumberFormat('ar-JO', {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  };
}

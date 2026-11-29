/** Formatting helpers — all money is stored as integer pence (AGENTS.md §7.1). */

const priceFormatters = new Map<string, Intl.NumberFormat>();
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function priceFormatter(locale: string): Intl.NumberFormat {
  const existing = priceFormatters.get(locale);
  if (existing) return existing;
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  priceFormatters.set(locale, formatter);
  return formatter;
}

function dateFormatter(locale: string): Intl.DateTimeFormat {
  const existing = dateFormatters.get(locale);
  if (existing) return existing;
  const formatter = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  dateFormatters.set(locale, formatter);
  return formatter;
}

export function formatPrice(pence: number, locale = 'en-GB'): string {
  return priceFormatter(locale).format(pence / 100);
}

export function formatDate(iso: string, locale = 'en-GB'): string {
  return dateFormatter(locale).format(new Date(iso));
}

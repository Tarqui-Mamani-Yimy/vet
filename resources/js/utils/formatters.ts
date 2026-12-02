/**
 * Formatting utilities for VetCare.
 */

/**
 * Format money with the given currency symbol and comma as decimal separator.
 * Defaults to Bolivianos ("Bs 150,00"); supports other symbols (e.g. "US$ 1.234,00").
 */
export function formatMoney(
  amount: string | number | null | undefined,
  symbol = 'Bs'
): string {
  if (amount === null || amount === undefined || amount === '') {
    return `${symbol} 0,00`;
  }
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) {
    return `${symbol} 0,00`;
  }
  return `${symbol} ${num.toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Parse a value from the API into a Date. A bare date ("2026-12-02") is read as local midnight:
 * `new Date("2026-12-02")` means UTC midnight, which is still the previous day in Bolivia (UTC-4)
 * and made every date-only value render one day early. Date-times pass through unchanged.
 */
export function parseDate(value: string | number | Date): Date {
  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }

  return new Date(value);
}

/**
 * Today's date as YYYY-MM-DD in the browser's local timezone. Unlike
 * `new Date().toISOString()`, it does not jump to tomorrow after 20:00 in Bolivia (UTC-4).
 */
export function todayLocal(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Format date string into readable Spanish format.
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  try {
    const d = parseDate(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

/**
 * Format date-time string into readable Spanish format.
 */
export function formatDateTime(dateTimeString: string | null | undefined): string {
  if (!dateTimeString) return '—';
  try {
    const d = parseDate(dateTimeString);
    if (isNaN(d.getTime())) return dateTimeString;
    return d.toLocaleDateString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateTimeString;
  }
}

/**
 * WhatsApp link for a phone number. wa.me needs the international number with the country
 * code and no "+": a Bolivian 8-digit number starting with 6 or 7 (mobile) gets "591" prepended;
 * numbers that already carry a country code are kept as they are; landlines get no link.
 */
export function whatsappUrl(phone: string | null | undefined): string | null {
  const digits = (phone ?? '').replace(/\D/g, '').replace(/^00/, '');
  // Empty, or a 7-digit Bolivian landline: landlines have no WhatsApp.
  if (digits === '' || /^\d{7}$/.test(digits)) {
    return null;
  }
  const international = /^[67]\d{7}$/.test(digits) ? `591${digits}` : digits;

  return `https://wa.me/${international}`;
}

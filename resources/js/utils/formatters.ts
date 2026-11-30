/**
 * Formatting utilities for VetCare OS.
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
 * Format date string into readable Spanish format.
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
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
    const d = new Date(dateTimeString);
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

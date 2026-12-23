// Shared formatting helpers used by the storefront and the admin panel.

// Euro amount with two decimals, e.g. 12.5 -> "12.50 €".
export function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} €`;
}

// Order / message reference such as "NH-4WN2X" or "MSG-AB12C".
export function createOrderId(prefix = 'NH') {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

// Short date + time in the current interface language (en / fi).
export function formatDateTime(iso, lang = 'en') {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return date.toLocaleString(lang === 'fi' ? 'fi-FI' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

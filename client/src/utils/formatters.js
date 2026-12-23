const CURRENCY_LOCALE = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

export function formatCurrency(amount, currency = 'INR') {
  const numericAmount = Number(amount) || 0;
  const locale = CURRENCY_LOCALE[currency] || 'en-IN';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: numericAmount % 1 === 0 ? 0 : 2,
    }).format(numericAmount);
  } catch {
    return `₹${numericAmount.toLocaleString('en-IN')}`;
  }
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Today in the user's own time zone; toISOString() alone would give the UTC day
function getTodayInput() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDateInput(dateString) {
  const date = new Date(dateString);
  if (!dateString || Number.isNaN(date.getTime())) return getTodayInput();
  // Saved dates are stored as UTC midnight, so they are read back in UTC
  return date.toISOString().split('T')[0];
}

export function getDaysUntil(dateString) {
  const target = new Date(dateString);
  const now = new Date();
  const targetMidnight = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((targetMidnight - nowMidnight) / (1000 * 60 * 60 * 24));
}

// Moves a payment date forward by one billing cycle
export function getNextPaymentDate(dateString, billingCycle) {
  const next = new Date(dateString);
  if (billingCycle === 'Weekly') {
    next.setUTCDate(next.getUTCDate() + 7);
    return next;
  }
  const day = next.getUTCDate();
  next.setUTCMonth(next.getUTCMonth() + (billingCycle === 'Yearly' ? 12 : 1));
  // A shorter month overflows (31 Jan becomes 3 Mar), so step back to its last day
  if (next.getUTCDate() !== day) next.setUTCDate(0);
  return next;
}

export function getMonthProgress() {
  const now = new Date();
  return {
    day: now.getDate(),
    daysInMonth: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
  };
}

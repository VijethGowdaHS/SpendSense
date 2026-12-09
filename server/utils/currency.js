const CURRENCY_LOCALE = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

function formatCurrencyServer(amount, currency = 'INR') {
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

module.exports = { formatCurrencyServer };

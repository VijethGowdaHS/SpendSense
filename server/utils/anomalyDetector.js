const { formatCurrencyServer } = require('./currency');

const MIN_HISTORICAL_TRANSACTIONS = 5;
const STD_DEV_MULTIPLIER = 2;
const MIN_PERCENTAGE_INCREASE = 50; // Ignore small variations (< 50% above average)

/**
 * Compute arithmetic mean and population standard deviation for an array of numbers.
 */
function calculateStats(values) {
  if (!values.length) {
    return { average: 0, stdDev: 0 };
  }
  const sum = values.reduce((acc, val) => acc + val, 0);
  const average = sum / values.length;
  const squaredDiffs = values.map((val) => Math.pow(val - average, 2));
  const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  return { average, stdDev };
}

/**
 * Build a human-readable explanation for a flagged transaction.
 */
function buildExplanation(tx, average, multiplier, currency) {
  const formattedAmount = formatCurrencyServer(tx.amount, currency);
  const formattedAvg = formatCurrencyServer(Math.round(average), currency);
  const roundedMultiplier = Math.round(multiplier);
  const multiplierLabel =
    Math.abs(multiplier - roundedMultiplier) < 0.15
      ? `${roundedMultiplier} times`
      : `${multiplier} times`;

  return `Your ${tx.category.toLowerCase()} expense of ${formattedAmount} is significantly higher than your historical average of ${formattedAvg}. This transaction is approximately ${multiplierLabel} your normal spending in this category.`;
}

/**
 * Detect unusual expense transactions per category using:
 *   Threshold = Average + (2 * Standard Deviation)
 *   AND Percentage Above Average >= 50%
 * Requires at least 5 historical transactions in a category before flagging.
 */
function detectAnomalies(expenseTransactions, currency = 'INR') {
  const expenses = [...expenseTransactions].sort((a, b) => {
    const dateDiff = new Date(a.date) - new Date(b.date);
    if (dateDiff !== 0) return dateDiff;
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
  });

  // Group expenses by category
  const grouped = {};
  for (const tx of expenses) {
    if (!grouped[tx.category]) {
      grouped[tx.category] = [];
    }
    grouped[tx.category].push(tx);
  }

  const anomalies = [];
  const categoryStats = [];
  let hasAnySufficientCategory = false;

  for (const [category, items] of Object.entries(grouped)) {
    const normalHistory = [];

    for (const tx of items) {
      if (normalHistory.length >= MIN_HISTORICAL_TRANSACTIONS) {
        hasAnySufficientCategory = true;
        const { average, stdDev } = calculateStats(normalHistory);
        const threshold = average + STD_DEV_MULTIPLIER * stdDev;
        const percentageAboveAverage =
          average > 0 ? Math.round(((tx.amount - average) / average) * 100) : 0;
        const multiplier = average > 0 ? Number((tx.amount / average).toFixed(1)) : 0;

        if (tx.amount > threshold && percentageAboveAverage >= MIN_PERCENTAGE_INCREASE) {
          anomalies.push({
            transactionId: tx._id,
            title: tx.title,
            amount: tx.amount,
            category: tx.category,
            date: tx.date,
            historicalAverage: Math.round(average),
            stdDev: Math.round(stdDev),
            threshold: Math.round(threshold),
            percentageAboveAverage,
            multiplier,
            explanation: buildExplanation(tx, average, multiplier, currency),
          });
          // Do not pollute future normal baseline with detected spike
          continue;
        }
      }
      normalHistory.push(tx.amount);
    }

    const { average, stdDev } = calculateStats(normalHistory);
    categoryStats.push({
      category,
      count: normalHistory.length,
      average: Math.round(average),
      stdDev: Math.round(stdDev),
      threshold: Math.round(average + STD_DEV_MULTIPLIER * stdDev),
      hasSufficientHistory: normalHistory.length >= MIN_HISTORICAL_TRANSACTIONS,
    });
  }

  // Sort flagged alerts newest-first
  anomalies.sort((a, b) => new Date(b.date) - new Date(a.date));
  categoryStats.sort((a, b) => b.count - a.count);

  let message = '';
  if (!hasAnySufficientCategory) {
    message =
      expenses.length < MIN_HISTORICAL_TRANSACTIONS
        ? `Only ${expenses.length} expense transaction(s) recorded. At least ${MIN_HISTORICAL_TRANSACTIONS} historical expenses in a category are needed before statistical anomaly detection can run.`
        : `Not enough transaction history in any single category yet. At least ${MIN_HISTORICAL_TRANSACTIONS} prior expenses in the same category are required to establish a reliable baseline.`;
  }

  return {
    sufficientHistory: hasAnySufficientCategory,
    minimumRequired: MIN_HISTORICAL_TRANSACTIONS,
    totalExpensesCount: expenses.length,
    message,
    anomalies,
    categoryStats,
  };
}

module.exports = {
  detectAnomalies,
  MIN_HISTORICAL_TRANSACTIONS,
};

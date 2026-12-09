const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Subscription = require('../models/Subscription');
const { getBudgetsWithSpending } = require('./budgetController');
const { getUpcomingRenewals } = require('./subscriptionController');
const { detectAnomalies } = require('../utils/anomalyDetector');

// GET /api/analytics/overview
async function getOverview(req, res) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const monthStart = new Date(currentYear, currentMonth - 1, 1);
    const monthEnd = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    const [
      allTotals,
      monthTotals,
      recentTransactions,
      budgetOverview,
      subscriptions,
      allExpenses,
    ] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId,
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.find({ userId }).sort({ date: -1, createdAt: -1 }).limit(5),
      getBudgetsWithSpending(req.user._id, currentMonth, currentYear),
      Subscription.find({ userId }).sort({ nextPaymentDate: 1 }),
      Transaction.find({ userId, type: 'Expense' }),
    ]);

    const totalIncome = allTotals.find((r) => r._id === 'Income')?.total || 0;
    const totalExpenses = allTotals.find((r) => r._id === 'Expense')?.total || 0;
    const currentBalance = totalIncome - totalExpenses;

    const currentMonthIncome = monthTotals.find((r) => r._id === 'Income')?.total || 0;
    const currentMonthExpenses = monthTotals.find((r) => r._id === 'Expense')?.total || 0;
    const monthlySavings = currentMonthIncome - currentMonthExpenses;

    const upcomingSubscriptions = getUpcomingRenewals(subscriptions, 7);
    const anomalyReport = detectAnomalies(allExpenses, req.user.currency || 'INR');

    return res.json({
      summary: {
        totalIncome,
        totalExpenses,
        currentBalance,
        monthlySavings,
        currentMonthIncome,
        currentMonthExpenses,
      },
      recentTransactions,
      budgetOverview,
      upcomingSubscriptions,
      anomalies: anomalyReport.anomalies,
      anomalySufficientHistory: anomalyReport.sufficientHistory,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load overview.' });
  }
}

// GET /api/analytics/monthly
async function getMonthlyAnalytics(req, res) {
  try {
    const monthsCount = Math.min(Math.max(Number(req.query.months) || 6, 1), 24);
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1), 1);

    const agg = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
    ]);

    // Build continuous sequence of months so empty months still appear cleanly on charts
    const monthly = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });

      const incomeRow = agg.find(
        (r) => r._id.year === y && r._id.month === m && r._id.type === 'Income'
      );
      const expenseRow = agg.find(
        (r) => r._id.year === y && r._id.month === m && r._id.type === 'Expense'
      );

      const income = incomeRow ? incomeRow.total : 0;
      const expense = expenseRow ? expenseRow.total : 0;

      monthly.push({
        year: y,
        month: m,
        label,
        income,
        expense,
        savings: income - expense,
      });
    }

    return res.json({ monthly });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load monthly analytics.' });
  }
}

// GET /api/analytics/categories
async function getCategoryAnalytics(req, res) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const match = { userId, type: 'Expense' };

    if (req.query.month && req.query.year) {
      const month = Number(req.query.month);
      const year = Number(req.query.year);
      match.date = {
        $gte: new Date(year, month - 1, 1),
        $lte: new Date(year, month, 0, 23, 59, 59, 999),
      };
    }

    const agg = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const grandTotal = agg.reduce((sum, item) => sum + item.total, 0);
    const categories = agg.map((item) => ({
      category: item._id,
      total: item.total,
      count: item.count,
      percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0,
    }));

    return res.json({ categories, grandTotal });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load category breakdown.' });
  }
}

// GET /api/analytics/anomalies
async function getAnomalies(req, res) {
  try {
    const expenses = await Transaction.find({
      userId: req.user._id,
      type: 'Expense',
    });

    const report = detectAnomalies(expenses, req.user.currency || 'INR');
    return res.json(report);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to analyze anomalies.' });
  }
}

module.exports = {
  getOverview,
  getMonthlyAnalytics,
  getCategoryAnalytics,
  getAnomalies,
};

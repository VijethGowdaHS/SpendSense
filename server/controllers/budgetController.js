const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

/**
 * Helper to compute spent amounts per category for a given user, month, and year.
 */
async function getBudgetsWithSpending(userId, month, year) {
  const budgets = await Budget.find({ userId, month, year }).sort({ category: 1 });
  if (!budgets.length) return [];

  const startOfMonth = new Date(year, month - 1, 1);
  const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

  const spendingAgg = await Transaction.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type: 'Expense',
        date: { $gte: startOfMonth, $lte: endOfMonth },
      },
    },
    {
      $group: {
        _id: '$category',
        spent: { $sum: '$amount' },
      },
    },
  ]);

  const spentByCategory = {};
  for (const row of spendingAgg) {
    spentByCategory[row._id] = row.spent;
  }

  return budgets.map((budget) => {
    const spent = spentByCategory[budget.category] || 0;
    const remaining = budget.amount - spent;
    const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;
    const warningLevel =
      percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'normal';

    return {
      ...budget.toObject(),
      spent,
      remaining,
      percentage,
      warningLevel,
    };
  });
}

// GET /api/budgets
async function getBudgets(req, res) {
  try {
    const now = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year = Number(req.query.year) || now.getFullYear();

    const budgets = await getBudgetsWithSpending(req.user._id, month, year);
    return res.json({ budgets, month, year });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch budgets.' });
  }
}

// POST /api/budgets
async function createBudget(req, res) {
  try {
    const now = new Date();
    const category = req.body.category;
    const amount = Number(req.body.amount);
    const month = Number(req.body.month) || now.getMonth() + 1;
    const year = Number(req.body.year) || now.getFullYear();

    if (!category || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Category and positive budget amount are required.' });
    }

    const existing = await Budget.findOne({
      userId: req.user._id,
      category,
      month,
      year,
    });
    if (existing) {
      return res.status(409).json({
        message: `A budget for ${category} already exists for ${month}/${year}. Edit the existing budget instead.`,
      });
    }

    const budget = await Budget.create({
      userId: req.user._id,
      category,
      amount,
      month,
      year,
    });

    return res.status(201).json({ message: 'Budget created successfully.', budget });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create budget.' });
  }
}

// PUT /api/budgets/:id
async function updateBudget(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid budget ID.' });
    }

    const budget = await Budget.findOne({ _id: id, userId: req.user._id });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found.' });
    }

    const { amount, category, month, year } = req.body;
    if (amount !== undefined) {
      if (Number(amount) <= 0) {
        return res.status(400).json({ message: 'Budget amount must be greater than 0.' });
      }
      budget.amount = Number(amount);
    }
    if (category !== undefined) budget.category = category;
    if (month !== undefined) budget.month = Number(month);
    if (year !== undefined) budget.year = Number(year);

    await budget.save();
    return res.json({ message: 'Budget updated successfully.', budget });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update budget.' });
  }
}

// DELETE /api/budgets/:id
async function deleteBudget(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid budget ID.' });
    }

    const deleted = await Budget.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Budget not found.' });
    }

    return res.json({ message: 'Budget deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete budget.' });
  }
}

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  getBudgetsWithSpending,
};

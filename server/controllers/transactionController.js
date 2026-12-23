const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { detectAnomalies } = require('../utils/anomalyDetector');

// GET /api/transactions
async function getTransactions(req, res) {
  try {
    const { search, category, type, startDate, endDate } = req.query;
    const query = { userId: req.user._id };

    if (type && ['Income', 'Expense'].includes(type)) {
      query.type = type;
    }
    if (category) {
      query.category = category;
    }
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }
    if (search && search.trim()) {
      // Escape special characters so the text is matched literally
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const transactions = await Transaction.find(query).sort({ date: -1, createdAt: -1 });
    return res.json({ transactions });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch transactions.' });
  }
}

// POST /api/transactions
async function createTransaction(req, res) {
  try {
    const { title, amount, type, category, date, paymentMethod, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Transaction title is required.' });
    }
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0.' });
    }
    if (!['Income', 'Expense'].includes(type)) {
      return res.status(400).json({ message: 'Type must be Income or Expense.' });
    }
    if (!category || !date) {
      return res.status(400).json({ message: 'Category and date are required.' });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date: new Date(date),
      paymentMethod: paymentMethod || 'UPI',
      description: description ? description.trim() : '',
    });

    // Check if the newly created expense is statistically unusual
    let anomalyAlert = null;
    if (type === 'Expense') {
      const userExpenses = await Transaction.find({
        userId: req.user._id,
        type: 'Expense',
      });
      const result = detectAnomalies(userExpenses, req.user.currency || 'INR');
      anomalyAlert =
        result.anomalies.find(
          (a) => a.transactionId.toString() === transaction._id.toString()
        ) || null;
    }

    return res.status(201).json({
      message: 'Transaction created successfully.',
      transaction,
      anomalyAlert,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create transaction.' });
  }
}

// PUT /api/transactions/:id
async function updateTransaction(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }

    const transaction = await Transaction.findOne({ _id: id, userId: req.user._id });
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    const { title, amount, type, category, date, paymentMethod, description } = req.body;
    if (title !== undefined) transaction.title = title.trim();
    if (amount !== undefined) transaction.amount = Number(amount);
    if (type !== undefined) transaction.type = type;
    if (category !== undefined) transaction.category = category;
    if (date !== undefined) transaction.date = new Date(date);
    if (paymentMethod !== undefined) transaction.paymentMethod = paymentMethod;
    if (description !== undefined) transaction.description = description.trim();

    await transaction.save();
    return res.json({ message: 'Transaction updated successfully.', transaction });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update transaction.' });
  }
}

// DELETE /api/transactions/:id
async function deleteTransaction(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }

    const deleted = await Transaction.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    return res.json({ message: 'Transaction deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete transaction.' });
  }
}

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};

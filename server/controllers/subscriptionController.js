const mongoose = require('mongoose');
const Subscription = require('../models/Subscription');

function getDaysUntilDue(dateValue) {
  const target = new Date(dateValue);
  const now = new Date();
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((targetDay - today) / (1000 * 60 * 60 * 24));
}

function calculateEstimatedMonthlyCost(subscriptions) {
  const total = subscriptions
    .filter((sub) => sub.status === 'Active')
    .reduce((sum, sub) => {
      if (sub.billingCycle === 'Weekly') return sum + sub.amount * 4.33;
      if (sub.billingCycle === 'Yearly') return sum + sub.amount / 12;
      return sum + sub.amount;
    }, 0);
  return Math.round(total);
}

function getUpcomingRenewals(subscriptions, withinDays = 7) {
  return subscriptions
    .filter((sub) => sub.status === 'Active')
    .map((sub) => ({
      ...(sub.toObject ? sub.toObject() : sub),
      daysUntilDue: getDaysUntilDue(sub.nextPaymentDate),
    }))
    .filter((sub) => sub.daysUntilDue >= 0 && sub.daysUntilDue <= withinDays)
    .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
}

// GET /api/subscriptions
async function getSubscriptions(req, res) {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id }).sort({
      nextPaymentDate: 1,
    });

    const estimatedMonthlyCost = calculateEstimatedMonthlyCost(subscriptions);
    const upcomingReminders = getUpcomingRenewals(subscriptions, 7);

    return res.json({
      subscriptions,
      estimatedMonthlyCost,
      upcomingReminders,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch subscriptions.' });
  }
}

// POST /api/subscriptions
async function createSubscription(req, res) {
  try {
    const { name, amount, billingCycle, nextPaymentDate, category, status } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Subscription name is required.' });
    }
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0.' });
    }
    if (!['Weekly', 'Monthly', 'Yearly'].includes(billingCycle)) {
      return res.status(400).json({ message: 'Invalid billing cycle.' });
    }
    if (!nextPaymentDate || !category) {
      return res.status(400).json({ message: 'Next payment date and category are required.' });
    }

    const subscription = await Subscription.create({
      userId: req.user._id,
      name: name.trim(),
      amount: Number(amount),
      billingCycle,
      nextPaymentDate: new Date(nextPaymentDate),
      category,
      status: status || 'Active',
    });

    return res.status(201).json({
      message: 'Subscription added successfully.',
      subscription,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to add subscription.' });
  }
}

// PUT /api/subscriptions/:id
async function updateSubscription(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid subscription ID.' });
    }

    const subscription = await Subscription.findOne({ _id: id, userId: req.user._id });
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found.' });
    }

    const { name, amount, billingCycle, nextPaymentDate, category, status } = req.body;
    if (name !== undefined) subscription.name = name.trim();
    if (amount !== undefined) subscription.amount = Number(amount);
    if (billingCycle !== undefined) subscription.billingCycle = billingCycle;
    if (nextPaymentDate !== undefined) subscription.nextPaymentDate = new Date(nextPaymentDate);
    if (category !== undefined) subscription.category = category;
    if (status !== undefined) subscription.status = status;

    await subscription.save();
    return res.json({ message: 'Subscription updated successfully.', subscription });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update subscription.' });
  }
}

// DELETE /api/subscriptions/:id
async function deleteSubscription(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid subscription ID.' });
    }

    const deleted = await Subscription.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Subscription not found.' });
    }

    return res.json({ message: 'Subscription deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete subscription.' });
  }
}

module.exports = {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription,
  getUpcomingRenewals,
};

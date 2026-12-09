const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subscription name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Subscription amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    billingCycle: {
      type: String,
      enum: {
        values: ['Weekly', 'Monthly', 'Yearly'],
        message: 'Billing cycle must be Weekly, Monthly, or Yearly',
      },
      required: [true, 'Billing cycle is required'],
    },
    nextPaymentDate: {
      type: Date,
      required: [true, 'Next payment date is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Paused', 'Cancelled'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Subscription = require('../models/Subscription');

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function currentMonthDate(hourOffset = 10) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hourOffset, 0, 0);
}

function dateInMonthOffset(monthsAgo, dayOfMonth) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, dayOfMonth, 12, 0, 0);
  // Clamp to today if date falls in the future within current month
  if (target > now) {
    return new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate()), 9, 0, 0);
  }
  return target;
}

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/spendsense';
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for seeding...');

    // Find or recreate demo user cleanly
    const demoEmail = 'demo@spendsense.app';
    let demoUser = await User.findOne({ email: demoEmail });
    if (demoUser) {
      await Promise.all([
        Transaction.deleteMany({ userId: demoUser._id }),
        Budget.deleteMany({ userId: demoUser._id }),
        Subscription.deleteMany({ userId: demoUser._id }),
      ]);
      await User.deleteOne({ _id: demoUser._id });
    }

    demoUser = await User.create({
      name: 'Aarav Sharma',
      email: demoEmail,
      password: 'demo1234',
      currency: 'INR',
    });

    const userId = demoUser._id;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // 35+ realistic transactions across 5 months + 3 deliberate unusual spikes
    const transactions = [
      // Income across 5 months
      { userId, title: 'Monthly Tech Salary', amount: 65000, type: 'Income', category: 'Salary', date: dateInMonthOffset(4, 1), paymentMethod: 'Bank Transfer', description: 'August payroll credit' },
      { userId, title: 'Monthly Tech Salary', amount: 65000, type: 'Income', category: 'Salary', date: dateInMonthOffset(3, 1), paymentMethod: 'Bank Transfer', description: 'September payroll credit' },
      { userId, title: 'UI/UX Freelance Project', amount: 14500, type: 'Income', category: 'Freelance', date: dateInMonthOffset(3, 18), paymentMethod: 'UPI', description: 'Landing page redesign' },
      { userId, title: 'Monthly Tech Salary', amount: 65000, type: 'Income', category: 'Salary', date: dateInMonthOffset(2, 1), paymentMethod: 'Bank Transfer', description: 'October payroll credit' },
      { userId, title: 'Monthly Tech Salary', amount: 68000, type: 'Income', category: 'Salary', date: dateInMonthOffset(1, 1), paymentMethod: 'Bank Transfer', description: 'November payroll credit' },
      { userId, title: 'React Consulting Milestone', amount: 18000, type: 'Income', category: 'Freelance', date: dateInMonthOffset(1, 15), paymentMethod: 'Bank Transfer', description: 'Dashboard components' },
      { userId, title: 'Monthly Tech Salary', amount: 68000, type: 'Income', category: 'Salary', date: new Date(currentYear, currentMonth - 1, 1, 10, 0, 0), paymentMethod: 'Bank Transfer', description: 'Current month salary' },

      // Normal Food history (7 normal items ~ ₹380–₹580) + 1 current month normal + 1 unusual spike
      { userId, title: 'Fresh Mart Groceries', amount: 480, type: 'Expense', category: 'Food', date: dateInMonthOffset(4, 6), paymentMethod: 'UPI', description: 'Weekly vegetables and milk' },
      { userId, title: 'Campus Cafe Lunch', amount: 360, type: 'Expense', category: 'Food', date: dateInMonthOffset(4, 19), paymentMethod: 'UPI', description: 'Lunch with friends' },
      { userId, title: 'South Indian Tiffin', amount: 420, type: 'Expense', category: 'Food', date: dateInMonthOffset(3, 7), paymentMethod: 'UPI', description: 'Breakfast order' },
      { userId, title: 'Supermarket Essentials', amount: 550, type: 'Expense', category: 'Food', date: dateInMonthOffset(3, 22), paymentMethod: 'Debit Card', description: 'Pantry restock' },
      { userId, title: 'Biryani House Dinner', amount: 490, type: 'Expense', category: 'Food', date: dateInMonthOffset(2, 10), paymentMethod: 'UPI', description: 'Weekend dinner' },
      { userId, title: 'Organic Grocery Basket', amount: 520, type: 'Expense', category: 'Food', date: dateInMonthOffset(1, 5), paymentMethod: 'UPI', description: 'Fruits and staples' },
      { userId, title: 'Coffee & Bakery Snacks', amount: 390, type: 'Expense', category: 'Food', date: dateInMonthOffset(1, 20), paymentMethod: 'UPI', description: 'Evening snacks' },
      { userId, title: 'Weekday Groceries', amount: 610, type: 'Expense', category: 'Food', date: currentMonthDate(9), paymentMethod: 'UPI', description: 'Weekly kitchen items' },
      // Unusual Food transaction
      { userId, title: 'Anniversary Fine Dining Treat', amount: 4800, type: 'Expense', category: 'Food', date: currentMonthDate(19), paymentMethod: 'Credit Card', description: 'Group celebration dinner at hotel' },

      // Normal Shopping history (6 normal items ~ ₹1,200–₹1,750) + 1 unusual spike
      { userId, title: 'Cotton Casual Shirts', amount: 1450, type: 'Expense', category: 'Shopping', date: dateInMonthOffset(4, 12), paymentMethod: 'Debit Card', description: 'Everyday office wear' },
      { userId, title: 'Desk Lamp & Organizer', amount: 1250, type: 'Expense', category: 'Shopping', date: dateInMonthOffset(3, 14), paymentMethod: 'UPI', description: 'Study table setup' },
      { userId, title: 'Running Socks & Bottle', amount: 1380, type: 'Expense', category: 'Shopping', date: dateInMonthOffset(2, 9), paymentMethod: 'UPI', description: 'Fitness accessories' },
      { userId, title: 'Wireless Mouse', amount: 1650, type: 'Expense', category: 'Shopping', date: dateInMonthOffset(2, 24), paymentMethod: 'Credit Card', description: 'Ergonomic mouse' },
      { userId, title: 'Winter Hoodie', amount: 1750, type: 'Expense', category: 'Shopping', date: dateInMonthOffset(1, 11), paymentMethod: 'Debit Card', description: 'Seasonal apparel' },
      { userId, title: 'Phone Case & Screen Guard', amount: 1520, type: 'Expense', category: 'Shopping', date: currentMonthDate(11), paymentMethod: 'UPI', description: 'Device accessories' },
      // Unusual Shopping transaction
      { userId, title: 'Designer Jacket & Sneakers', amount: 12000, type: 'Expense', category: 'Shopping', date: currentMonthDate(18), paymentMethod: 'Credit Card', description: 'Major wardrobe purchase' },

      // Normal Transport history (6 normal items ~ ₹260–₹420) + 1 unusual spike
      { userId, title: 'Metro Smart Card Recharge', amount: 300, type: 'Expense', category: 'Transport', date: dateInMonthOffset(4, 4), paymentMethod: 'UPI', description: 'Monthly commute pass' },
      { userId, title: 'City Cab Ride', amount: 340, type: 'Expense', category: 'Transport', date: dateInMonthOffset(3, 15), paymentMethod: 'UPI', description: 'Rainy day commute' },
      { userId, title: 'Two-Wheeler Fuel', amount: 420, type: 'Expense', category: 'Transport', date: dateInMonthOffset(2, 6), paymentMethod: 'Cash', description: 'Petrol refill' },
      { userId, title: 'Metro Top-up', amount: 300, type: 'Expense', category: 'Transport', date: dateInMonthOffset(1, 8), paymentMethod: 'UPI', description: 'Commute card' },
      { userId, title: 'Auto & Bus Fares', amount: 280, type: 'Expense', category: 'Transport', date: dateInMonthOffset(1, 23), paymentMethod: 'Cash', description: 'Local travel' },
      { userId, title: 'Scooter Fuel Refill', amount: 400, type: 'Expense', category: 'Transport', date: currentMonthDate(8), paymentMethod: 'UPI', description: 'Petrol station' },
      // Unusual Transport transaction
      { userId, title: 'Emergency Intercity Cab', amount: 3200, type: 'Expense', category: 'Transport', date: currentMonthDate(17), paymentMethod: 'UPI', description: 'Outstation round trip cab' },

      // Bills, Education, Healthcare, Entertainment, Travel (normal variety)
      { userId, title: 'Broadband Fiber Plan', amount: 1199, type: 'Expense', category: 'Bills', date: dateInMonthOffset(3, 5), paymentMethod: 'Net Banking', description: 'Monthly internet bill' },
      { userId, title: 'Electricity & Water Bill', amount: 2450, type: 'Expense', category: 'Bills', date: dateInMonthOffset(2, 5), paymentMethod: 'UPI', description: 'Utility payment' },
      { userId, title: 'Broadband Fiber Plan', amount: 1199, type: 'Expense', category: 'Bills', date: dateInMonthOffset(1, 5), paymentMethod: 'Net Banking', description: 'Monthly internet bill' },
      { userId, title: 'Electricity & Fiber Bills', amount: 3900, type: 'Expense', category: 'Bills', date: currentMonthDate(12), paymentMethod: 'UPI', description: 'Current month utilities' },
      { userId, title: 'Online JavaScript Course', amount: 1499, type: 'Expense', category: 'Education', date: dateInMonthOffset(2, 17), paymentMethod: 'Debit Card', description: 'Full-stack course' },
      { userId, title: 'Technical Textbooks', amount: 1850, type: 'Expense', category: 'Education', date: dateInMonthOffset(1, 14), paymentMethod: 'UPI', description: 'Semester reference books' },
      { userId, title: 'Pharmacy & Vitamins', amount: 780, type: 'Expense', category: 'Healthcare', date: dateInMonthOffset(2, 21), paymentMethod: 'UPI', description: 'Monthly supplements' },
      { userId, title: 'Dental Checkup', amount: 1200, type: 'Expense', category: 'Healthcare', date: dateInMonthOffset(1, 19), paymentMethod: 'Debit Card', description: 'Routine dental visit' },
      { userId, title: 'Weekend Movie & Popcorn', amount: 680, type: 'Expense', category: 'Entertainment', date: dateInMonthOffset(2, 26), paymentMethod: 'UPI', description: 'IMAX evening show' },
      { userId, title: 'Concert Ticket', amount: 1600, type: 'Expense', category: 'Entertainment', date: dateInMonthOffset(1, 25), paymentMethod: 'Credit Card', description: 'Indie music fest' },
      { userId, title: 'Train Ticket Home', amount: 1950, type: 'Expense', category: 'Travel', date: dateInMonthOffset(3, 27), paymentMethod: 'Net Banking', description: 'Weekend family visit' },
    ];

    await Transaction.insertMany(transactions);

    // Current month budgets showing Normal (<80%), Warning (80-99%), and Exceeded (100%+)
    const budgets = [
      { userId, category: 'Food', amount: 8000, month: currentMonth, year: currentYear },
      { userId, category: 'Shopping', amount: 10000, month: currentMonth, year: currentYear },
      { userId, category: 'Bills', amount: 4500, month: currentMonth, year: currentYear },
      { userId, category: 'Transport', amount: 6000, month: currentMonth, year: currentYear },
    ];
    await Budget.insertMany(budgets);

    // Subscriptions (with 2 due within next 7 days!)
    const subscriptions = [
      {
        userId,
        name: 'Netflix Premium',
        amount: 649,
        billingCycle: 'Monthly',
        nextPaymentDate: daysFromNow(2),
        category: 'Entertainment',
        status: 'Active',
      },
      {
        userId,
        name: 'Spotify Duo',
        amount: 149,
        billingCycle: 'Monthly',
        nextPaymentDate: daysFromNow(5),
        category: 'Entertainment',
        status: 'Active',
      },
      {
        userId,
        name: 'Google One 200GB',
        amount: 210,
        billingCycle: 'Monthly',
        nextPaymentDate: daysFromNow(14),
        category: 'Bills',
        status: 'Active',
      },
      {
        userId,
        name: 'Amazon Prime',
        amount: 1499,
        billingCycle: 'Yearly',
        nextPaymentDate: daysFromNow(45),
        category: 'Shopping',
        status: 'Active',
      },
      {
        userId,
        name: 'Cult.fit Gym Pass',
        amount: 1650,
        billingCycle: 'Monthly',
        nextPaymentDate: daysFromNow(20),
        category: 'Healthcare',
        status: 'Paused',
      },
    ];
    await Subscription.insertMany(subscriptions);

    console.log('Seed complete!');
    console.log(`Demo credentials: ${demoEmail} / demo1234`);
    console.log(`Inserted ${transactions.length} transactions, ${budgets.length} budgets, ${subscriptions.length} subscriptions.`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

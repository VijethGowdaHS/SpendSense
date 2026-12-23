import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  HandCoins,
  AlertTriangle,
  CalendarClock,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Plus,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, getMonthProgress } from '../utils/formatters';
import SummaryCard from '../components/SummaryCard';
import CategoryBadge from '../components/CategoryBadge';
import IncomeExpenseBarChart from '../charts/IncomeExpenseBarChart';
import SpendingTrendLineChart from '../charts/SpendingTrendLineChart';
import CategoryDoughnutChart from '../charts/CategoryDoughnutChart';

export default function Dashboard() {
  const { user, currency } = useAuth();
  const [overview, setOverview] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [anomalyData, setAnomalyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const now = new Date();
        const [overviewRes, monthlyRes, catRes, anomalyRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/monthly', { params: { months: 6 } }),
          api.get('/analytics/categories', {
            params: { month: now.getMonth() + 1, year: now.getFullYear() },
          }),
          api.get('/analytics/anomalies'),
        ]);

        setOverview(overviewRes.data);
        setMonthly(monthlyRes.data.monthly || []);
        setCategories(catRes.data.categories || []);
        setAnomalyData(anomalyRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 rounded-lg bg-slate-800/80 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl border border-slate-800 bg-[#11182c] animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-2xl border border-slate-800 bg-[#11182c] animate-pulse" />
          <div className="h-80 rounded-2xl border border-slate-800 bg-[#11182c] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
        {error}
      </div>
    );
  }

  const summary = overview?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0,
    monthlySavings: 0,
    currentMonthIncome: 0,
    currentMonthExpenses: 0,
  };

  const recentTransactions = overview?.recentTransactions || [];
  const budgetOverview = overview?.budgetOverview || [];
  const { day, daysInMonth } = getMonthProgress();
  const daysLeft = daysInMonth - day + 1; // Counts today
  const budgetLeft = budgetOverview.reduce((sum, b) => sum + b.remaining, 0);
  const safeToSpend = Math.max(0, Math.floor(budgetLeft / daysLeft));
  const upcomingSubscriptions = overview?.upcomingSubscriptions || [];
  const anomalies = anomalyData?.anomalies || [];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Here is your real-time financial overview from your recorded activity.
          </p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Add Transaction</span>
        </Link>
      </div>

      {/* Safe to Spend Today */}
      <section className="flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
        <HandCoins className="h-8 w-8 shrink-0 text-emerald-400" />
        <div>
          <h2 className="text-sm font-semibold text-emerald-300">Safe to spend today</h2>
          {budgetOverview.length === 0 ? (
            <p className="mt-1 text-sm text-slate-400">
              <Link to="/budgets" className="font-medium text-violet-400 hover:text-violet-300">
                Set a budget
              </Link>{' '}
              to see how much you can spend each day.
            </p>
          ) : (
            <>
              <p className="mt-1 text-2xl font-bold text-white">
                {formatCurrency(safeToSpend, currency)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {budgetLeft > 0
                  ? `${formatCurrency(budgetLeft, currency)} left in your budgets, ${daysLeft} day${daysLeft === 1 ? '' : 's'} to go including today`
                  : 'You have used all of your budgets for this month'}
              </p>
            </>
          )}
        </div>
      </section>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome, currency)}
          subtitle={`This month: ${formatCurrency(summary.currentMonthIncome, currency)}`}
          icon={TrendingUp}
          accent="green"
        />
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses, currency)}
          subtitle={`This month: ${formatCurrency(summary.currentMonthExpenses, currency)}`}
          icon={TrendingDown}
          accent="red"
        />
        <SummaryCard
          title="Current Balance"
          value={formatCurrency(summary.currentBalance, currency)}
          subtitle="All-time income minus expenses"
          icon={Wallet}
          accent="blue"
        />
        <SummaryCard
          title="Monthly Savings"
          value={formatCurrency(summary.monthlySavings, currency)}
          subtitle={
            summary.currentMonthIncome > 0
              ? `${Math.round((summary.monthlySavings / summary.currentMonthIncome) * 100)}% savings rate this month`
              : 'Current month net savings'
          }
          icon={PiggyBank}
          accent="purple"
        />
      </div>

      {/* Charts Row 1: Income vs Expenses + Spending Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Income vs Expenses</h2>
              <p className="text-xs text-slate-400">Last 6 months comparison</p>
            </div>
            <Link to="/analytics" className="text-xs font-medium text-violet-400 hover:text-violet-300">
              View Analytics →
            </Link>
          </div>
          {monthly.some((m) => m.income > 0 || m.expense > 0) ? (
            <IncomeExpenseBarChart data={monthly} currency={currency} />
          ) : (
            <p className="py-24 text-center text-sm text-slate-400">
              Add transactions to visualize monthly income vs expenses.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Monthly Spending Trend</h2>
              <p className="text-xs text-slate-400">Expense trajectory over time</p>
            </div>
          </div>
          {monthly.some((m) => m.expense > 0) ? (
            <SpendingTrendLineChart data={monthly} currency={currency} />
          ) : (
            <p className="py-24 text-center text-sm text-slate-400">
              No expense history recorded yet.
            </p>
          )}
        </section>
      </div>

      {/* Middle Row: Category Breakdown + Unusual Expense Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">Category Breakdown</h2>
            <p className="text-xs text-slate-400">Current month expenses by category</p>
          </div>
          {categories.length > 0 ? (
            <CategoryDoughnutChart data={categories} currency={currency} />
          ) : (
            <p className="py-24 text-center text-sm text-slate-400">
              No expenses recorded for this month yet.
            </p>
          )}
        </section>

        <section className="lg:col-span-3 rounded-2xl border border-slate-800 bg-[#11182c] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="text-base font-semibold text-white">Unusual Transaction Alerts</h2>
                <p className="text-xs text-slate-400">
                  Explainable statistical anomaly detection (Mean + 2 × StdDev)
                </p>
              </div>
            </div>
            <Link to="/analytics" className="text-xs font-medium text-violet-400 hover:text-violet-300">
              Full Report →
            </Link>
          </div>

          {!anomalyData?.sufficientHistory ? (
            <div className="flex-1 flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0b1020] p-4 text-sm text-slate-300">
              <Info className="h-5 w-5 text-blue-400 shrink-0" />
              <p>{anomalyData?.message || 'Add at least 5 historical transactions in a category to enable anomaly detection.'}</p>
            </div>
          ) : anomalies.length === 0 ? (
            <div className="flex-1 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-200">
              <Info className="h-5 w-5 text-emerald-400 shrink-0" />
              <p>All recent expenses align with your normal historical spending patterns.</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
              {anomalies.slice(0, 4).map((item) => (
                <div
                  key={item.transactionId}
                  className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{item.title}</span>
                      <CategoryBadge category={item.category} />
                    </div>
                    <span className="text-sm font-bold text-rose-300">
                      {formatCurrency(item.amount, currency)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">{item.explanation}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-400">
                    <span>Avg: {formatCurrency(item.historicalAverage, currency)}</span>
                    <span>•</span>
                    <span className="text-rose-300 font-medium">
                      +{item.percentageAboveAverage}% above average
                    </span>
                    <span>•</span>
                    <span>{formatDate(item.date)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Row: Recent Transactions + Budget Usage + Subscription Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Recent Transactions</h2>
            <Link to="/transactions" className="text-xs font-medium text-violet-400 hover:text-violet-300">
              See all
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">No transactions recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentTransactions.map((tx) => {
                const isIncome = tx.type === 'Income';
                return (
                  <li
                    key={tx._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/70 bg-[#0b1020]/70 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isIncome
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="h-4 w-4" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">{tx.title}</p>
                        <p className="text-xs text-slate-400">
                          {tx.category} • {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-semibold whitespace-nowrap ${
                        isIncome ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Budget Usage Overview */}
        <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Budget Usage Overview</h2>
            <Link to="/budgets" className="text-xs font-medium text-violet-400 hover:text-violet-300">
              Manage
            </Link>
          </div>

          {budgetOverview.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              No budgets set for this month.
            </p>
          ) : (
            <div className="space-y-4">
              {budgetOverview.slice(0, 4).map((b) => {
                const isExceeded = b.percentage >= 100;
                const isWarn = b.percentage >= 80 && b.percentage < 100;
                return (
                  <div key={b._id}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-200">{b.category}</span>
                      <span className="text-slate-400">
                        {formatCurrency(b.spent, currency)} / {formatCurrency(b.amount, currency)} (
                        <span
                          className={
                            isExceeded
                              ? 'text-rose-400 font-semibold'
                              : isWarn
                              ? 'text-amber-400 font-semibold'
                              : 'text-slate-300'
                          }
                        >
                          {b.percentage}%
                        </span>
                        )
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          isExceeded
                            ? 'bg-rose-500'
                            : isWarn
                            ? 'bg-amber-500'
                            : 'bg-gradient-to-r from-violet-500 to-blue-500'
                        }`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming Subscription Reminders */}
        <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4.5 w-4.5 text-blue-400" />
              <h2 className="text-base font-semibold text-white">Upcoming Renewals</h2>
            </div>
            <Link to="/subscriptions" className="text-xs font-medium text-violet-400 hover:text-violet-300">
              View all
            </Link>
          </div>

          {upcomingSubscriptions.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              No subscriptions due within the next 7 days.
            </p>
          ) : (
            <ul className="space-y-3">
              {upcomingSubscriptions.map((sub) => (
                <li
                  key={sub._id}
                  className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-500/5 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{sub.name}</p>
                    <p className="text-xs text-blue-300">
                      {formatDate(sub.nextPaymentDate)} •{' '}
                      {sub.daysUntilDue === 0
                        ? 'Due today'
                        : `In ${sub.daysUntilDue} day${sub.daysUntilDue === 1 ? '' : 's'}`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {formatCurrency(sub.amount, currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

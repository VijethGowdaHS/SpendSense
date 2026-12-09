import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MONTH_NAMES } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import CategoryBadge from '../components/CategoryBadge';
import IncomeExpenseBarChart from '../charts/IncomeExpenseBarChart';
import CategoryDoughnutChart from '../charts/CategoryDoughnutChart';
import SpendingTrendLineChart from '../charts/SpendingTrendLineChart';
import BudgetUtilisationBarChart from '../charts/BudgetUtilisationBarChart';

export default function Analytics() {
  const { currency } = useAuth();
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [monthsRange, setMonthsRange] = useState(6);

  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [budgetData, setBudgetData] = useState([]);
  const [anomalyData, setAnomalyData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [monthlyRes, catRes, budgetRes, anomalyRes] = await Promise.all([
        api.get('/analytics/monthly', { params: { months: monthsRange } }),
        api.get('/analytics/categories', { params: { month, year } }),
        api.get('/budgets', { params: { month, year } }),
        api.get('/analytics/anomalies'),
      ]);

      setMonthlyData(monthlyRes.data.monthly || []);
      setCategoryData(catRes.data.categories || []);
      setBudgetData(budgetRes.data.budgets || []);
      setAnomalyData(anomalyRes.data);
    } catch {
      // Handled gracefully with empty states
    } finally {
      setLoading(false);
    }
  }, [month, year, monthsRange]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];
  const anomalies = anomalyData?.anomalies || [];
  const categoryStats = anomalyData?.categoryStats || [];

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Analytics & Anomaly Detection
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Interactive charts and explainable statistical spending insights from MongoDB data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Trend timeframe"
            value={monthsRange}
            onChange={(e) => setMonthsRange(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-[#11182c] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            <option value={3}>Last 3 Months</option>
            <option value={6}>Last 6 Months</option>
            <option value={12}>Last 12 Months</option>
          </select>

          <select
            aria-label="Filter month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-[#11182c] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-[#11182c] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-12 text-center text-sm text-slate-400">
          Loading charts and anomaly analysis...
        </div>
      ) : (
        <>
          {/* 4 Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">
                  Monthly Income vs Expenses
                </h2>
                <p className="text-xs text-slate-400">
                  Side-by-side cashflow over the last {monthsRange} months
                </p>
              </div>
              {monthlyData.some((m) => m.income > 0 || m.expense > 0) ? (
                <IncomeExpenseBarChart data={monthlyData} currency={currency} />
              ) : (
                <p className="py-24 text-center text-sm text-slate-400">
                  No transaction data available for this range.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">
                  Category-wise Expenses ({MONTH_NAMES[month - 1]} {year})
                </h2>
                <p className="text-xs text-slate-400">Share of total monthly spending</p>
              </div>
              {categoryData.length > 0 ? (
                <CategoryDoughnutChart data={categoryData} currency={currency} />
              ) : (
                <p className="py-24 text-center text-sm text-slate-400">
                  No expense entries in {MONTH_NAMES[month - 1]} {year}.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">Spending Trend</h2>
                <p className="text-xs text-slate-400">
                  Total monthly outflow over the last {monthsRange} months
                </p>
              </div>
              {monthlyData.some((m) => m.expense > 0) ? (
                <SpendingTrendLineChart data={monthlyData} currency={currency} />
              ) : (
                <p className="py-24 text-center text-sm text-slate-400">
                  No expense trend data available yet.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">
                  Budget Utilisation ({MONTH_NAMES[month - 1]} {year})
                </h2>
                <p className="text-xs text-slate-400">Budget limits vs actual spent</p>
              </div>
              {budgetData.length > 0 ? (
                <BudgetUtilisationBarChart data={budgetData} currency={currency} />
              ) : (
                <p className="py-24 text-center text-sm text-slate-400">
                  No budgets configured for {MONTH_NAMES[month - 1]} {year}.
                </p>
              )}
            </section>
          </div>

          {/* Explainable Anomaly Detection Section */}
          <section className="rounded-2xl border border-slate-800 bg-[#11182c] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-violet-500/15 p-2.5 text-violet-400">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Explainable Unusual Expense Detection
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Flags expenses exceeding <code className="text-violet-300">Average + (2 × StdDev)</code> and at least{' '}
                    <code className="text-violet-300">+50%</code> above your category average (requires ≥ 5 historical expenses per category).
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center self-start rounded-full border border-slate-700 bg-[#0b1020] px-3 py-1 text-xs font-medium text-slate-300">
                {anomalies.length} Alert{anomalies.length === 1 ? '' : 's'} Detected
              </span>
            </div>

            {!anomalyData?.sufficientHistory ? (
              <div className="flex items-start gap-3 rounded-xl border border-blue-500/25 bg-blue-500/5 p-4 text-sm text-blue-100">
                <Info className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Insufficient Historical Data</p>
                  <p className="mt-1 text-xs text-slate-300">{anomalyData?.message}</p>
                </div>
              </div>
            ) : anomalies.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm text-emerald-200">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <p>No unusual spending spikes were detected across your historical categories.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {anomalies.map((item) => (
                  <div
                    key={item.transactionId}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
                          <h3 className="font-semibold text-white">{item.title}</h3>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <CategoryBadge category={item.category} />
                          <span className="text-xs text-slate-400">{formatDate(item.date)}</span>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-rose-300">
                        {formatCurrency(item.amount, currency)}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-200 bg-[#0b1020]/80 rounded-lg p-3 border border-slate-800">
                      {item.explanation}
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                      <div className="rounded-lg bg-[#0b1020] px-2.5 py-1.5">
                        <span className="block text-[10px] text-slate-400">Hist. Avg</span>
                        <span className="font-semibold text-slate-200">
                          {formatCurrency(item.historicalAverage, currency)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0b1020] px-2.5 py-1.5">
                        <span className="block text-[10px] text-slate-400">Threshold</span>
                        <span className="font-semibold text-slate-200">
                          {formatCurrency(item.threshold, currency)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0b1020] px-2.5 py-1.5">
                        <span className="block text-[10px] text-slate-400">Increase</span>
                        <span className="font-semibold text-rose-300">
                          +{item.percentageAboveAverage}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Category Statistical Baseline Table */}
            {categoryStats.length > 0 && (
              <div className="pt-2">
                <h3 className="text-sm font-semibold text-slate-200 mb-3">
                  Category Statistical Baselines
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#0d1324] text-slate-400 uppercase tracking-wider border-b border-slate-800">
                        <th className="px-4 py-2.5">Category</th>
                        <th className="px-4 py-2.5">Normal Count</th>
                        <th className="px-4 py-2.5">Mean</th>
                        <th className="px-4 py-2.5">Std Dev</th>
                        <th className="px-4 py-2.5">Threshold (Mean + 2σ)</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {categoryStats.map((stat) => (
                        <tr key={stat.category} className="hover:bg-slate-800/30">
                          <td className="px-4 py-2.5 font-medium text-white">{stat.category}</td>
                          <td className="px-4 py-2.5 text-slate-300">{stat.count}</td>
                          <td className="px-4 py-2.5 text-slate-300">
                            {formatCurrency(stat.average, currency)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-300">
                            {formatCurrency(stat.stdDev, currency)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-300">
                            {stat.hasSufficientHistory
                              ? formatCurrency(stat.threshold, currency)
                              : '—'}
                          </td>
                          <td className="px-4 py-2.5">
                            {stat.hasSufficientHistory ? (
                              <span className="text-emerald-400 font-medium">Active</span>
                            ) : (
                              <span className="text-slate-400">
                                Needs {Math.max(0, 5 - stat.count)} more
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

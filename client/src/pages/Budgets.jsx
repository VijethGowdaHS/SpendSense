import { useCallback, useEffect, useState } from 'react';
import { Plus, Wallet, Pencil, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EXPENSE_CATEGORIES, MONTH_NAMES } from '../utils/constants';
import { formatCurrency, getMonthProgress } from '../utils/formatters';
import CategoryBadge from '../components/CategoryBadge';
import ModalDialog from '../components/ModalDialog';
import EmptyState from '../components/EmptyState';

// Early in the month a single purchase would distort the forecast
const MIN_FORECAST_DAYS = 7;

export default function Budgets() {
  const { currency } = useAuth();
  const { showToast } = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [formData, setFormData] = useState({
    category: 'Food',
    amount: '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/budgets', { params: { month, year } });
      setBudgets(res.data.budgets || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load budgets.', 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, showToast]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const openCreateModal = () => {
    setEditingBudget(null);
    setFormData({
      category: 'Food',
      amount: '',
      month,
      year,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setFormData({
      category: budget.category,
      amount: String(budget.amount),
      month: budget.month,
      year: budget.year,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    const limit = Number(formData.amount);
    if (!formData.amount || Number.isNaN(limit) || limit <= 0) {
      next.amount = 'Spending limit must be greater than 0.';
    }
    if (!formData.category) next.category = 'Category is required.';
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        category: formData.category,
        amount: Number(formData.amount),
        month: Number(formData.month),
        year: Number(formData.year),
      };

      if (editingBudget) {
        await api.put(`/budgets/${editingBudget._id}`, payload);
        showToast('Budget updated successfully.');
      } else {
        await api.post('/budgets', payload);
        showToast('Budget created successfully.');
      }
      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save budget.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/budgets/${deleteTarget._id}`);
      showToast('Budget deleted.');
      setDeleteTarget(null);
      fetchBudgets();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete budget.', 'error');
    }
  };

  const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudgeted - totalSpent;

  const { day, daysInMonth } = getMonthProgress();
  const showForecast =
    month === now.getMonth() + 1 && year === now.getFullYear() && day >= MIN_FORECAST_DAYS;

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Monthly Budgets</h1>
          <p className="mt-1 text-sm text-slate-400">
            Set category spending limits and monitor real-time usage against expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select month"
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
            aria-label="Select year"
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

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Create Budget</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Budgeted ({MONTH_NAMES[month - 1]})
          </p>
          <p className="mt-2 text-2xl font-bold text-white">
            {formatCurrency(totalBudgeted, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Actual Spent
          </p>
          <p className="mt-2 text-2xl font-bold text-violet-300">
            {formatCurrency(totalSpent, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Remaining
          </p>
          <p
            className={`mt-2 text-2xl font-bold ${
              totalRemaining < 0 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {formatCurrency(totalRemaining, currency)}
          </p>
        </div>
      </div>

      {/* Budget Cards */}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-12 text-center text-sm text-slate-400">
          Loading monthly budgets...
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={`No budgets set for ${MONTH_NAMES[month - 1]} ${year}`}
          description="Create a monthly budget for any expense category to track spending limits and receive 80% / 100% threshold alerts."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Create First Budget
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {budgets.map((budget) => {
            const pct = budget.percentage;
            const isExceeded = pct >= 100;
            const isWarning = pct >= 80 && pct < 100;

            const forecast = Math.round((budget.spent / day) * daysInMonth);
            const isHeadingOver = showForecast && forecast > budget.amount;

            const barColor = isExceeded
              ? 'bg-rose-500'
              : isWarning
              ? 'bg-amber-500'
              : 'bg-gradient-to-r from-violet-500 to-blue-500';

            const borderClass = isExceeded
              ? 'border-rose-500/40'
              : isWarning
              ? 'border-amber-500/40'
              : 'border-slate-800';

            return (
              <div
                key={budget._id}
                className={`rounded-2xl border ${borderClass} bg-[#11182c] p-5 flex flex-col justify-between transition-colors`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <CategoryBadge category={budget.category} />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(budget)}
                        aria-label={`Edit ${budget.category} budget`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-blue-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(budget)}
                        aria-label={`Delete ${budget.category} budget`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Spent</p>
                      <p className="text-xl font-bold text-white">
                        {formatCurrency(budget.spent, currency)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Limit</p>
                      <p className="text-sm font-semibold text-slate-300">
                        {formatCurrency(budget.amount, currency)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span
                        className={`font-semibold ${
                          isExceeded
                            ? 'text-rose-400'
                            : isWarning
                            ? 'text-amber-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {pct}% consumed
                      </span>
                      <span className="text-slate-400">
                        {budget.remaining >= 0
                          ? `${formatCurrency(budget.remaining, currency)} left`
                          : `${formatCurrency(Math.abs(budget.remaining), currency)} over`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    {showForecast && (
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-slate-400">Month-end forecast</span>
                        <span
                          className={`font-semibold ${
                            isHeadingOver ? 'text-amber-400' : 'text-slate-300'
                          }`}
                        >
                          {formatCurrency(forecast, currency)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Warning Banner */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  {isExceeded ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-rose-300">
                      <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
                      <span>Budget exceeded (100%+). Review spending in {budget.category}.</span>
                    </div>
                  ) : isWarning ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                      <span>Warning: Over 80% of monthly budget used.</span>
                    </div>
                  ) : isHeadingOver ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                      <span>
                        At this pace you will go over by{' '}
                        {formatCurrency(forecast - budget.amount, currency)}.
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>On track within monthly limit.</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <ModalDialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBudget ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
        subtitle="Set a spending limit for an expense category."
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div>
            <label htmlFor="budget-category" className="block text-xs font-medium text-slate-300 mb-1.5">
              Expense Category *
            </label>
            <select
              id="budget-category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              disabled={Boolean(editingBudget)}
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none disabled:opacity-60"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="budget-amount" className="block text-xs font-medium text-slate-300 mb-1.5">
              Monthly Spending Limit ({currency}) *
            </label>
            <input
              id="budget-amount"
              type="number"
              min="1"
              step="1"
              value={formData.amount}
              onChange={(e) => {
                setFormData({ ...formData, amount: e.target.value });
                if (formErrors.amount) setFormErrors({ ...formErrors, amount: '' });
              }}
              placeholder="e.g., 5000"
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
            {formErrors.amount && <p className="mt-1 text-xs text-rose-400">{formErrors.amount}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="budget-month" className="block text-xs font-medium text-slate-300 mb-1.5">
                Month
              </label>
              <select
                id="budget-month"
                value={formData.month}
                disabled={Boolean(editingBudget)}
                onChange={(e) => setFormData({ ...formData, month: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none disabled:opacity-60"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="budget-year" className="block text-xs font-medium text-slate-300 mb-1.5">
                Year
              </label>
              <select
                id="budget-year"
                value={formData.year}
                disabled={Boolean(editingBudget)}
                onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none disabled:opacity-60"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingBudget ? 'Update Budget' : 'Create Budget'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation */}
      <ModalDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Budget"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Delete the <span className="font-semibold text-white">{deleteTarget?.category}</span> budget
          for {MONTH_NAMES[(deleteTarget?.month || 1) - 1]} {deleteTarget?.year}?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteTarget(null)}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
          >
            Delete
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}

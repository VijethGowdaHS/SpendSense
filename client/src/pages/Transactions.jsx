import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  FilterX,
  ArrowLeftRight,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/constants';
import { formatCurrency, formatDate, formatDateInput } from '../utils/formatters';
import CategoryBadge from '../components/CategoryBadge';
import ModalDialog from '../components/ModalDialog';
import EmptyState from '../components/EmptyState';

const EMPTY_FORM = {
  title: '',
  amount: '',
  type: 'Expense',
  category: 'Food',
  date: formatDateInput(),
  paymentMethod: 'UPI',
  description: '',
};

export default function Transactions() {
  const { currency } = useAuth();
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (filterType) params.type = filterType;
      if (filterCategory) params.category = filterCategory;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/transactions', { params });
      setTransactions(res.data.transactions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [search, filterType, filterCategory, startDate, endDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTransactions]);

  const openAddModal = () => {
    setEditingTx(null);
    setFormData({ ...EMPTY_FORM, date: formatDateInput() });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setFormData({
      title: tx.title,
      amount: String(tx.amount),
      type: tx.type,
      category: tx.category,
      date: formatDateInput(tx.date),
      paymentMethod: tx.paymentMethod || 'UPI',
      description: tx.description || '',
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleTypeChange = (nextType) => {
    const validCategories = nextType === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const nextCategory = validCategories.includes(formData.category)
      ? formData.category
      : validCategories[0];
    setFormData((prev) => ({ ...prev, type: nextType, category: nextCategory }));
  };

  const validateForm = () => {
    const next = {};
    if (!formData.title.trim()) next.title = 'Title is required.';
    const numAmount = Number(formData.amount);
    if (!formData.amount || Number.isNaN(numAmount) || numAmount <= 0) {
      next.amount = 'Enter a valid amount greater than 0.';
    }
    if (!formData.category) next.category = 'Category is required.';
    if (!formData.date) next.date = 'Date is required.';
    if (!formData.paymentMethod) next.paymentMethod = 'Payment method is required.';
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        amount: Number(formData.amount),
        description: formData.description.trim(),
      };

      if (editingTx) {
        await api.put(`/transactions/${editingTx._id}`, payload);
        showToast('Transaction updated successfully.');
      } else {
        const res = await api.post('/transactions', payload);
        showToast('Transaction added successfully.');
        if (res.data?.anomalyAlert) {
          showToast(res.data.anomalyAlert.explanation, 'warning');
        }
      }

      setFormModalOpen(false);
      fetchTransactions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save transaction.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/transactions/${deleteTarget._id}`);
      showToast('Transaction deleted.');
      setDeleteTarget(null);
      fetchTransactions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete transaction.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilterType('');
    setFilterCategory('');
    setStartDate('');
    setEndDate('');
  };

  const hasFilters = Boolean(search || filterType || filterCategory || startDate || endDate);

  const categoryChoices =
    formData.type === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Transactions</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track, search, and manage all your income and expense entries.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 transition-all shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Filters */}
      <search className="block rounded-2xl border border-slate-800 bg-[#11182c] p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search transactions"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or notes..."
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#0b1020] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          <select
            aria-label="Filter by category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#0b1020] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#0b1020] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
          />

          <div className="flex gap-2">
            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3 py-2 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Clear all filters"
                aria-label="Clear all filters"
                className="shrink-0 rounded-xl border border-slate-700 bg-[#0b1020] px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <FilterX className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </search>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Table / Empty / Loading */}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-12 text-center text-sm text-slate-400">
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={hasFilters ? 'No matching transactions' : 'No transactions yet'}
          description={
            hasFilters
              ? 'Try adjusting your search term, category, or date range.'
              : 'Add your first income or expense transaction to start tracking your finances.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openAddModal}
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
              >
                Add First Transaction
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#11182c]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1324] text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Transaction</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {transactions.map((tx) => {
                  const isIncome = tx.type === 'Income';
                  return (
                    <tr
                      key={tx._id}
                      className="hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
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
                          <div>
                            <p className="font-medium text-white">{tx.title}</p>
                            {tx.description && (
                              <p className="text-xs text-slate-400 line-clamp-1">
                                {tx.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <CategoryBadge category={tx.category} />
                      </td>
                      <td className="px-5 py-4 text-slate-300 whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="px-5 py-4 text-slate-400 whitespace-nowrap">
                        {tx.paymentMethod}
                      </td>
                      <td
                        className={`px-5 py-4 text-right font-semibold whitespace-nowrap ${
                          isIncome ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(tx)}
                            aria-label={`Edit ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-blue-300 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tx)}
                            aria-label={`Delete ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <ModalDialog
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
        subtitle="Record an income or expense entry to keep your dashboard accurate."
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {/* Type Switch */}
          <fieldset>
            <legend className="text-xs font-medium text-slate-300 mb-2">Transaction Type</legend>
            <div className="grid grid-cols-2 gap-2">
              {['Expense', 'Income'].map((t) => (
                <label
                  key={t}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    formData.type === t
                      ? t === 'Income'
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-violet-500/50 bg-violet-500/15 text-violet-300'
                      : 'border-slate-700 bg-[#0b1020] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="type"
                    value={t}
                    checked={formData.type === t}
                    onChange={() => handleTypeChange(t)}
                    className="sr-only"
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="tx-title" className="block text-xs font-medium text-slate-300 mb-1.5">
              Title *
            </label>
            <input
              id="tx-title"
              type="text"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                if (formErrors.title) setFormErrors({ ...formErrors, title: '' });
              }}
              placeholder="e.g., Grocery shopping, Monthly salary"
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
            {formErrors.title && <p className="mt-1 text-xs text-rose-400">{formErrors.title}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-amount" className="block text-xs font-medium text-slate-300 mb-1.5">
                Amount ({currency}) *
              </label>
              <input
                id="tx-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={(e) => {
                  setFormData({ ...formData, amount: e.target.value });
                  if (formErrors.amount) setFormErrors({ ...formErrors, amount: '' });
                }}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
              />
              {formErrors.amount && <p className="mt-1 text-xs text-rose-400">{formErrors.amount}</p>}
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                Date *
              </label>
              <input
                id="tx-date"
                type="date"
                value={formData.date}
                onChange={(e) => {
                  setFormData({ ...formData, date: e.target.value });
                  if (formErrors.date) setFormErrors({ ...formErrors, date: '' });
                }}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
              {formErrors.date && <p className="mt-1 text-xs text-rose-400">{formErrors.date}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-category" className="block text-xs font-medium text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                id="tx-category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {categoryChoices.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tx-method" className="block text-xs font-medium text-slate-300 mb-1.5">
                Payment Method *
              </label>
              <select
                id="tx-method"
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="tx-description" className="block text-xs font-medium text-slate-300 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              id="tx-description"
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Add any helpful notes..."
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingTx ? 'Update Transaction' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation Modal */}
      <ModalDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Transaction"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-white">{deleteTarget?.title}</span> (
          {formatCurrency(deleteTarget?.amount, currency)})? This action cannot be undone.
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
            disabled={deleting}
            onClick={handleDelete}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}

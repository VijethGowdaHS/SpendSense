import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  CalendarClock,
  CheckCircle2,
  Pencil,
  Trash2,
  BellRing,
  Repeat,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  BILLING_CYCLES,
  EXPENSE_CATEGORIES,
  SUBSCRIPTION_STATUSES,
} from '../utils/constants';
import {
  formatCurrency,
  formatDate,
  formatDateInput,
  getDaysUntil,
  getNextPaymentDate,
} from '../utils/formatters';
import CategoryBadge from '../components/CategoryBadge';
import ModalDialog from '../components/ModalDialog';
import EmptyState from '../components/EmptyState';

const EMPTY_SUB = {
  name: '',
  amount: '',
  billingCycle: 'Monthly',
  nextPaymentDate: formatDateInput(),
  category: 'Entertainment',
  status: 'Active',
};

export default function Subscriptions() {
  const { currency } = useAuth();
  const { showToast } = useToast();

  const [subscriptions, setSubscriptions] = useState([]);
  const [estimatedMonthlyCost, setEstimatedMonthlyCost] = useState(0);
  const [upcomingReminders, setUpcomingReminders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [formData, setFormData] = useState(EMPTY_SUB);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/subscriptions');
      setSubscriptions(res.data.subscriptions || []);
      setEstimatedMonthlyCost(res.data.estimatedMonthlyCost || 0);
      setUpcomingReminders(res.data.upcomingReminders || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load subscriptions.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const openAddModal = () => {
    setEditingSub(null);
    setFormData({ ...EMPTY_SUB, nextPaymentDate: formatDateInput() });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (sub) => {
    setEditingSub(sub);
    setFormData({
      name: sub.name,
      amount: String(sub.amount),
      billingCycle: sub.billingCycle,
      nextPaymentDate: formatDateInput(sub.nextPaymentDate),
      category: sub.category,
      status: sub.status,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Subscription name is required.';
    const amt = Number(formData.amount);
    if (!formData.amount || Number.isNaN(amt) || amt <= 0) {
      next.amount = 'Enter a valid amount greater than 0.';
    }
    if (!formData.nextPaymentDate) next.nextPaymentDate = 'Next payment date is required.';
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        amount: Number(formData.amount),
      };
      if (editingSub) {
        await api.put(`/subscriptions/${editingSub._id}`, payload);
        showToast('Subscription updated.');
      } else {
        await api.post('/subscriptions', payload);
        showToast('Subscription added.');
      }
      setModalOpen(false);
      fetchSubscriptions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save subscription.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/subscriptions/${deleteTarget._id}`);
      showToast('Subscription deleted.');
      setDeleteTarget(null);
      fetchSubscriptions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete subscription.', 'error');
    }
  };

  const handleMarkPaid = async (sub) => {
    try {
      const nextPaymentDate = getNextPaymentDate(sub.nextPaymentDate, sub.billingCycle);
      await api.put(`/subscriptions/${sub._id}`, { nextPaymentDate });
      showToast(`${sub.name} marked as paid. Next payment: ${formatDate(nextPaymentDate)}.`);
      fetchSubscriptions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not mark subscription as paid.', 'error');
    }
  };

  const activeCount = subscriptions.filter((s) => s.status === 'Active').length;
  const filteredSubs =
    statusFilter === 'All'
      ? subscriptions
      : subscriptions.filter((s) => s.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Subscriptions</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track recurring bills, estimated monthly spend, and upcoming renewal reminders.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Add Subscription</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Estimated Monthly Cost
          </p>
          <p className="mt-2 text-2xl font-bold text-white">
            {formatCurrency(estimatedMonthlyCost, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Normalized from active cycles</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Active Subscriptions
          </p>
          <p className="mt-2 text-2xl font-bold text-violet-300">{activeCount}</p>
          <p className="mt-1 text-xs text-slate-400">Out of {subscriptions.length} total</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Due Within 7 Days
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-400">{upcomingReminders.length}</p>
          <p className="mt-1 text-xs text-slate-400">Upcoming renewal alerts</p>
        </div>
      </div>

      {/* Upcoming 7-Day Reminders */}
      {upcomingReminders.length > 0 && (
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-300 mb-3">
            <BellRing className="h-4.5 w-4.5" />
            <span>Upcoming Renewals in Next 7 Days</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingReminders.map((sub) => (
              <div
                key={sub._id}
                className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-[#11182c] px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{sub.name}</p>
                  <p className="text-xs text-slate-400">
                    {formatDate(sub.nextPaymentDate)} •{' '}
                    <span className="text-blue-300 font-medium">
                      {sub.daysUntilDue === 0
                        ? 'Due today'
                        : `In ${sub.daysUntilDue} day${sub.daysUntilDue === 1 ? '' : 's'}`}
                    </span>
                  </p>
                </div>
                <span className="text-sm font-bold text-white">
                  {formatCurrency(sub.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', ...SUBSCRIPTION_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === status
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                : 'border border-slate-800 bg-[#11182c] text-slate-400 hover:text-white'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Subscriptions Grid */}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-12 text-center text-sm text-slate-400">
          Loading subscriptions...
        </div>
      ) : filteredSubs.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No subscriptions found"
          description="Add recurring services like Netflix, Spotify, cloud storage, or gym memberships to track upcoming renewals."
          action={
            <button
              type="button"
              onClick={openAddModal}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Add First Subscription
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSubs.map((sub) => {
            const days = getDaysUntil(sub.nextPaymentDate);
            const isDueSoon = sub.status === 'Active' && days >= 0 && days <= 7;
            const isOverdue = sub.status === 'Active' && days < 0;
            const statusClasses = {
              Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
              Paused: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
              Cancelled: 'bg-slate-700/40 text-slate-400 border-slate-700',
            }[sub.status];

            return (
              <div
                key={sub._id}
                className="rounded-2xl border border-slate-800 bg-[#11182c] p-5 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-white">{sub.name}</h3>
                      <div className="mt-1.5 flex items-center gap-2">
                        <CategoryBadge category={sub.category} />
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClasses}`}
                        >
                          {sub.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(sub)}
                        aria-label={`Edit ${sub.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-blue-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sub)}
                        aria-label={`Delete ${sub.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-bold text-white">
                        {formatCurrency(sub.amount, currency)}
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400">
                        / {sub.billingCycle.toLowerCase()}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Repeat className="h-3.5 w-3.5 text-violet-400" />
                      {sub.billingCycle}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Next billing</span>
                  <span
                    className={`font-medium ${
                      isOverdue ? 'text-rose-300' : isDueSoon ? 'text-blue-300' : 'text-slate-200'
                    }`}
                  >
                    {formatDate(sub.nextPaymentDate)}
                    {isDueSoon &&
                      ` (${days === 0 ? 'Today' : `${days}d left`})`}
                    {isOverdue && ` (${-days}d overdue)`}
                  </span>
                </div>
                {sub.status === 'Active' && days <= 0 && (
                  <button
                    type="button"
                    onClick={() => handleMarkPaid(sub)}
                    aria-label={`Mark ${sub.name} as paid`}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Mark as paid</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <ModalDialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSub ? 'Edit Subscription' : 'Add Subscription'}
        subtitle="Keep track of recurring payments without connecting any external bank account."
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div>
            <label htmlFor="sub-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Subscription Name *
            </label>
            <input
              id="sub-name"
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
              }}
              placeholder="e.g., Netflix, Spotify, iCloud+"
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
            />
            {formErrors.name && <p className="mt-1 text-xs text-rose-400">{formErrors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sub-amount" className="block text-xs font-medium text-slate-300 mb-1.5">
                Amount ({currency}) *
              </label>
              <input
                id="sub-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={(e) => {
                  setFormData({ ...formData, amount: e.target.value });
                  if (formErrors.amount) setFormErrors({ ...formErrors, amount: '' });
                }}
                placeholder="499"
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
              />
              {formErrors.amount && <p className="mt-1 text-xs text-rose-400">{formErrors.amount}</p>}
            </div>

            <div>
              <label htmlFor="sub-cycle" className="block text-xs font-medium text-slate-300 mb-1.5">
                Billing Cycle *
              </label>
              <select
                id="sub-cycle"
                value={formData.billingCycle}
                onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {BILLING_CYCLES.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {cycle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sub-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                Next Payment Date *
              </label>
              <input
                id="sub-date"
                type="date"
                value={formData.nextPaymentDate}
                onChange={(e) => {
                  setFormData({ ...formData, nextPaymentDate: e.target.value });
                  if (formErrors.nextPaymentDate) {
                    setFormErrors({ ...formErrors, nextPaymentDate: '' });
                  }
                }}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
              {formErrors.nextPaymentDate && (
                <p className="mt-1 text-xs text-rose-400">{formErrors.nextPaymentDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="sub-category" className="block text-xs font-medium text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                id="sub-category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sub-status" className="block text-xs font-medium text-slate-300 mb-1.5">
              Status
            </label>
            <select
              id="sub-status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {SUBSCRIPTION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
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
              {saving ? 'Saving...' : editingSub ? 'Update Subscription' : 'Add Subscription'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation */}
      <ModalDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Subscription"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to remove{' '}
          <span className="font-semibold text-white">{deleteTarget?.name}</span>?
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

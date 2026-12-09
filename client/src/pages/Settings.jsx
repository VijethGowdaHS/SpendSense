import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Coins, LogOut, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CURRENCIES } from '../utils/constants';
import { formatDate } from '../utils/formatters';

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const next = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        currency,
      });
      showToast('Profile and preferences updated successfully.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('You have been logged out.');
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your profile information, currency display preference, and session.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          noValidate
          className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#11182c] p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800">
            <User className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">Profile & Preferences</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                Full Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
                aria-invalid={Boolean(errors.name)}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="settings-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                Email Address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                }}
                aria-invalid={Boolean(errors.email)}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="settings-currency" className="block text-sm font-medium text-slate-200 mb-1.5">
              Preferred Display Currency
            </label>
            <div className="relative">
              <Coins className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="settings-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0b1020] pl-10 pr-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              >
                {CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Default is Indian Rupee (INR ₹). Changing this updates formatting across all cards and charts.
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 transition-all"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>

        {/* Account Info & Logout */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#11182c] p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h2 className="text-base font-semibold text-white">Account Security</h2>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-400">Account Name</dt>
                <dd className="font-medium text-white">{user?.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Currency</dt>
                <dd className="font-medium text-violet-300">{user?.currency || 'INR'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Member Since</dt>
                <dd className="font-medium text-slate-200">{formatDate(user?.createdAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Auth Method</dt>
                <dd className="font-medium text-emerald-400">JWT + bcrypt</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-[#11182c] p-6">
            <h2 className="text-base font-semibold text-white">Session Management</h2>
            <p className="mt-1 text-xs text-slate-400">
              Sign out from your SpendSense session on this browser.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

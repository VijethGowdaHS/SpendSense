import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Calendar, Menu, Sparkles, AlertTriangle, CalendarClock, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';
import api from '../services/api';

export default function Topbar({ onOpenMenu }) {
  const { user, currency } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState({ subscriptions: [], anomalies: [], budgets: [] });
  const dropdownRef = useRef(null);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const res = await api.get('/analytics/overview');
        const data = res.data || {};
        const warningBudgets = (data.budgetOverview || []).filter((b) => b.percentage >= 80);
        setAlerts({
          subscriptions: data.upcomingSubscriptions || [],
          anomalies: (data.anomalies || []).slice(0, 3),
          budgets: warningBudgets,
        });
      } catch {
        // Silently skip if offline or unauthenticated
      }
    };
    loadNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalNotifications =
    alerts.subscriptions.length + alerts.anomalies.length + alerts.budgets.length;

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0d1324]/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Logo visible in topbar across breakpoints */}
        <Link to="/" className="flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-base font-bold text-white">SpendSense</span>
        </Link>

        <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-800/80 bg-[#11182c] px-3 py-1.5 text-xs font-medium text-slate-300">
          <Calendar className="h-3.5 w-3.5 text-violet-400" />
          <span>{todayFormatted}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications Popover */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Toggle notifications"
            aria-expanded={notifOpen}
            className="relative rounded-xl border border-slate-800 bg-[#11182c] p-2 text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
          >
            <Bell className="h-4.5 w-4.5" />
            {totalNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-violet-500 px-1 text-[10px] font-bold text-white">
                {totalNotifications}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-800 bg-[#11182c] p-4 shadow-2xl z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h2 className="text-sm font-semibold text-white">Smart Notifications</h2>
                <span className="text-xs text-slate-400">{totalNotifications} active</span>
              </div>

              {totalNotifications === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No upcoming subscription reminders, budget warnings, or expense alerts right now.
                </p>
              ) : (
                <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                  {alerts.anomalies.map((item) => (
                    <Link
                      key={item.transactionId}
                      to="/analytics"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-2.5 hover:bg-rose-500/10 transition-colors"
                    >
                      <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-medium text-rose-200">
                          Unusual {item.category}: {item.title}
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          {formatCurrency(item.amount, currency)} ({item.percentageAboveAverage}% above avg)
                        </p>
                      </div>
                    </Link>
                  ))}

                  {alerts.subscriptions.map((sub) => (
                    <Link
                      key={sub._id}
                      to="/subscriptions"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/5 p-2.5 hover:bg-blue-500/10 transition-colors"
                    >
                      <CalendarClock className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-medium text-blue-200">Renewal Due: {sub.name}</p>
                        <p className="text-slate-400 mt-0.5">
                          {formatCurrency(sub.amount, currency)} •{' '}
                          {sub.daysUntilDue === 0
                            ? 'Due today'
                            : `In ${sub.daysUntilDue} day${sub.daysUntilDue === 1 ? '' : 's'}`}
                        </p>
                      </div>
                    </Link>
                  ))}

                  {alerts.budgets.map((b) => (
                    <Link
                      key={b._id}
                      to="/budgets"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5 hover:bg-amber-500/10 transition-colors"
                    >
                      <Wallet className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-medium text-amber-200">
                          {b.category} Budget at {b.percentage}%
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          {formatCurrency(b.spent, currency)} of {formatCurrency(b.amount, currency)} used
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <Link
          to="/settings"
          className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#11182c] px-2.5 py-1.5 hover:border-slate-700 transition-colors"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-white leading-tight">{user?.name || 'User'}</p>
            <p className="text-[11px] text-slate-400 leading-tight">{user?.email || ''}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}

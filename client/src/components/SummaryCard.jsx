export default function SummaryCard({ title, value, subtitle, icon: Icon, accent = 'purple' }) {
  const accentStyles = {
    purple: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    red: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
  }[accent] || 'bg-violet-500/15 text-violet-400 border-violet-500/20';

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#11182c] p-5 transition-colors hover:border-slate-700/90">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl border p-2.5 ${accentStyles}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

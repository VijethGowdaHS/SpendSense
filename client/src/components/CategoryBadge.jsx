import {
  Utensils,
  ShoppingBag,
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Receipt,
  Plane,
  Briefcase,
  Laptop,
  Layers,
} from 'lucide-react';

const CATEGORY_META = {
  Food: { icon: Utensils, classes: 'bg-amber-500/15 text-amber-300 border-amber-500/25' },
  Shopping: { icon: ShoppingBag, classes: 'bg-pink-500/15 text-pink-300 border-pink-500/25' },
  Transport: { icon: Car, classes: 'bg-blue-500/15 text-blue-300 border-blue-500/25' },
  Entertainment: { icon: Film, classes: 'bg-violet-500/15 text-violet-300 border-violet-500/25' },
  Education: { icon: GraduationCap, classes: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25' },
  Healthcare: { icon: HeartPulse, classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' },
  Bills: { icon: Receipt, classes: 'bg-rose-500/15 text-rose-300 border-rose-500/25' },
  Travel: { icon: Plane, classes: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25' },
  Salary: { icon: Briefcase, classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' },
  Freelance: { icon: Laptop, classes: 'bg-teal-500/15 text-teal-300 border-teal-500/25' },
  Other: { icon: Layers, classes: 'bg-slate-500/15 text-slate-300 border-slate-500/25' },
};

export function getCategoryIcon(category) {
  return (CATEGORY_META[category] || CATEGORY_META.Other).icon;
}

export default function CategoryBadge({ category }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.Other;
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${meta.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{category}</span>
    </span>
  );
}

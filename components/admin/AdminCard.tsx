import React from 'react';
import { LucideIcon } from 'lucide-react';

interface AdminCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  variant?: 'amber' | 'blue' | 'purple' | 'emerald';
}

export const AdminCard: React.FC<AdminCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'amber',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'blue':
        return {
          bg: 'from-blue-500/10 to-indigo-500/5',
          border: 'border-blue-500/20 hover:border-blue-500/40',
          iconBg: 'bg-blue-500/10 text-blue-400',
          glow: 'group-hover:shadow-blue-500/10',
        };
      case 'purple':
        return {
          bg: 'from-purple-500/10 to-fuchsia-500/5',
          border: 'border-purple-500/20 hover:border-purple-500/40',
          iconBg: 'bg-purple-500/10 text-purple-400',
          glow: 'group-hover:shadow-purple-500/10',
        };
      case 'emerald':
        return {
          bg: 'from-emerald-500/10 to-teal-500/5',
          border: 'border-emerald-500/20 hover:border-emerald-500/40',
          iconBg: 'bg-emerald-500/10 text-emerald-400',
          glow: 'group-hover:shadow-emerald-500/10',
        };
      default:
        return {
          bg: 'from-amber-500/10 to-orange-500/5',
          border: 'border-amber-500/20 hover:border-amber-500/40',
          iconBg: 'bg-amber-500/10 text-amber-400',
          glow: 'group-hover:shadow-amber-500/10',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      className={`group relative rounded-2xl border bg-gradient-to-br p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${styles.bg} ${styles.border} ${styles.glow}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        <div className={`p-2.5 rounded-xl border border-white/5 ${styles.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold tracking-tight text-slate-100">{value}</span>
          {trend && (
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                trend.isPositive
                  ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                  : 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
              }`}
            >
              {trend.isPositive ? '+' : ''}
              {trend.value}
            </span>
          )}
        </div>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
};

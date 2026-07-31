import React from 'react';

export type BadgeVariant = 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED' | 'PUBLISHED' | 'DRAFT' | 'ARCHIVED' | 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR';

interface StatusBadgeProps {
  status: BadgeVariant | string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const getBadgeStyle = (val: string) => {
    switch (val.toUpperCase()) {
      case 'UPCOMING':
      case 'PUBLISHED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'ONGOING':
      case 'SUPER_ADMIN':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'COMPLETED':
      case 'ADMIN':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'DRAFT':
      case 'EDITOR':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'CANCELLED':
      case 'ARCHIVED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs font-medium' : 'px-3 py-1 text-sm font-medium';

  return (
    <span
      className={`inline-flex items-center rounded-full border backdrop-blur-sm transition-colors ${sizeClasses} ${getBadgeStyle(
        status
      )}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
      {status}
    </span>
  );
};

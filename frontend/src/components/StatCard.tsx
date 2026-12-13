import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  subtextBadge?: string;
  icon?: React.ReactNode;
  valueColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  subtextBadge,
  icon,
  valueColor = 'text-slate-900',
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-slate-600">{label}</span>
        {icon && <span className="text-slate-400">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-2.5">
        <span className={`text-2xl font-bold tracking-tight ${valueColor}`}>{value}</span>
        {subtextBadge && (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-50 text-red-700">
            {subtextBadge}
          </span>
        )}
        {subtext && <span className="text-xs text-slate-500">{subtext}</span>}
      </div>
    </div>
  );
};

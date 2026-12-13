import React from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  rightLabel?: React.ReactNode;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  rightLabel,
  children,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {rightLabel && <div className="text-xs font-medium">{rightLabel}</div>}
      </div>
      {children}
    </div>
  );
};

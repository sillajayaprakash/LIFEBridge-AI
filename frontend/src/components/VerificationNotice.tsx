import React from 'react';
import { Info, ShieldAlert } from 'lucide-react';

interface VerificationNoticeProps {
  message: string;
  variant?: 'warning' | 'info';
}

export const VerificationNotice: React.FC<VerificationNoticeProps> = ({
  message,
  variant = 'warning',
}) => {
  if (variant === 'info') {
    return (
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700">
        <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
      <Info className="w-4 h-4 text-amber-700 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

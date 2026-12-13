import React from 'react';
import { Loader2, Inbox, AlertCircle } from 'lucide-react';

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Analyzing incident data...',
}) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <Loader2 className="w-7 h-7 text-blue-600 animate-spin mb-3" />
    <p className="text-xs font-medium text-slate-600">{message}</p>
  </div>
);

export const EmptyState: React.FC<{ title: string; description: string }> = ({
  title,
  description,
}) => (
  <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border border-slate-200 p-6">
    <Inbox className="w-8 h-8 text-slate-400 mb-2" />
    <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
    <div className="flex items-center gap-2">
      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
      <span>{message}</span>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="px-2.5 py-1 rounded-md bg-white border border-red-200 font-semibold text-red-700 hover:bg-red-100"
      >
        Retry
      </button>
    )}
  </div>
);

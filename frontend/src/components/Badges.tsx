import React from 'react';
import type { UrgencyLevel, IncidentStatus } from '../types/incident';

export const UrgencyBadge: React.FC<{ urgency: UrgencyLevel; variant?: 'soft' | 'solid' }> = ({
  urgency,
  variant = 'soft',
}) => {
  if (variant === 'solid') {
    const solidStyles: Record<UrgencyLevel, string> = {
      CRITICAL: 'bg-red-600 text-white',
      MODERATE: 'bg-amber-500 text-white',
      LOW: 'bg-teal-600 text-white',
    };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase ${solidStyles[urgency]}`}
      >
        {urgency}
      </span>
    );
  }

  const softStyles: Record<UrgencyLevel, string> = {
    CRITICAL: 'bg-red-50 text-red-700 border border-red-200',
    MODERATE: 'bg-amber-50 text-amber-700 border border-amber-200',
    LOW: 'bg-teal-50 text-teal-700 border border-teal-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${softStyles[urgency]}`}
    >
      {urgency}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: IncidentStatus }> = ({ status }) => {
  const styles: Record<IncidentStatus, string> = {
    'Active Response': 'text-slate-800 font-semibold',
    Dispatched: 'text-slate-700 font-medium',
    'Pending Review': 'text-amber-700 font-medium',
    'Verified Closed': 'text-teal-700 font-semibold',
    Resolved: 'text-teal-700 font-semibold',
  };

  return <span className={`text-xs ${styles[status]}`}>{status}</span>;
};

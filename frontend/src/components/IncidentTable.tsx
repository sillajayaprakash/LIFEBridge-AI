import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Incident } from '../types/incident';
import { UrgencyBadge, StatusBadge } from './Badges';
import { useIncidents } from '../context/IncidentContext';
import { t } from '../i18n/translations';

interface IncidentTableProps {
  incidents: Incident[];
  actionLabel?: string;
  showReportedTime?: boolean;
}

export const IncidentTable: React.FC<IncidentTableProps> = ({
  incidents,
  actionLabel = 'Inspect',
  showReportedTime = false,
}) => {
  const navigate = useNavigate();
  const { setActiveIncidentId, language } = useIncidents();

  const handleOpen = (id: string) => {
    setActiveIncidentId(id);
    navigate(`/incidents/${id}`);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3 px-4">{t(language, 'colIncidentId')}</th>
            <th className="py-3 px-4">{t(language, 'colTitle')}</th>
            <th className="py-3 px-4">{t(language, 'colCategory')}</th>
            <th className="py-3 px-4">{t(language, 'colLocation')}</th>
            <th className="py-3 px-4">{t(language, 'colPriority')}</th>
            {showReportedTime && <th className="py-3 px-4">{t(language, 'colReportedTime')}</th>}
            <th className="py-3 px-4">{t(language, 'colStatus')}</th>
            <th className="py-3 px-4 text-right">{t(language, 'colAction')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {incidents.map((inc) => (
            <tr
              key={inc.id}
              onClick={() => handleOpen(inc.id)}
              className="hover:bg-slate-50/80 cursor-pointer transition-colors"
            >
              <td className="py-3.5 px-4 font-semibold text-blue-600 whitespace-nowrap">
                {inc.id}
              </td>
              <td className="py-3.5 px-4 font-medium text-slate-900 max-w-xs">
                {inc.title}
              </td>
              <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                {inc.category}
              </td>
              <td className="py-3.5 px-4 text-slate-600">{inc.location}</td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <UrgencyBadge urgency={inc.urgency} />
              </td>
              {showReportedTime && (
                <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                  {inc.reportedTime}
                </td>
              )}
              <td className="py-3.5 px-4 whitespace-nowrap">
                <StatusBadge status={inc.status} />
              </td>
              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpen(inc.id);
                  }}
                  className="text-blue-600 hover:text-blue-800 font-semibold"
                >
                  {actionLabel}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

import React from 'react';
import { CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import type { EmergencyResource } from '../types/incident';

export const ResourceCard: React.FC<{ resource: EmergencyResource }> = ({ resource }) => {
  return (
    <div
      className={`bg-white rounded-xl p-4 border transition-shadow hover:shadow-sm ${
        resource.verified ? 'border-slate-200' : 'border-amber-300 bg-amber-50/10'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        {resource.verified ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
            <CheckCircle2 className="w-3 h-3" />
            VERIFIED OFFICIAL
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <AlertTriangle className="w-3 h-3" />
            UNVERIFIED LISTING
          </span>
        )}
        <span className="text-xs text-slate-500 font-medium">
          {resource.distanceKm !== null ? `${resource.distanceKm} km` : 'Distance unavailable'}
        </span>
      </div>

      <h3 className="text-sm font-semibold text-slate-900 leading-snug">{resource.name}</h3>
      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{resource.address}</p>

      <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
        <div className="flex items-center justify-between">
          <span>Last verified:</span>
          <span className="font-medium text-slate-700">
            {resource.lastVerified ?? 'Pending verification'}
          </span>
        </div>
        {resource.sourceUrl && resource.sourceDomain ? (
          <a
            href={resource.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium pt-0.5"
          >
            <span>{resource.sourceDomain}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <div className="text-amber-700 font-medium pt-0.5">
            No official source URL provided
          </div>
        )}
      </div>
    </div>
  );
};

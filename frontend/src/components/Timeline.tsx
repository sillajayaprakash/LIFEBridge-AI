import React from 'react';
import type { TimelineEvent } from '../types/incident';

export const Timeline: React.FC<{ events: TimelineEvent[] }> = ({ events }) => {
  return (
    <div className="relative pl-4 space-y-4 border-l border-slate-200">
      {events.map((ev) => (
        <div key={ev.id} className="relative">
          <span
            className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
              ev.highlight ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          />
          <div className="text-[11px] font-medium text-slate-400">{ev.timestamp}</div>
          <div
            className={`text-xs font-semibold mt-0.5 ${
              ev.highlight ? 'text-blue-600' : 'text-slate-900'
            }`}
          >
            {ev.title}
          </div>
          <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{ev.description}</div>
        </div>
      ))}
    </div>
  );
};

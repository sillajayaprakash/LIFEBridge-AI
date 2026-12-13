import React from 'react';
import { Check } from 'lucide-react';
import type { ActionItem } from '../types/incident';

interface ActionChecklistProps {
  title: string;
  badgeText: string;
  badgeVariant: 'red' | 'blue';
  items: ActionItem[];
  onToggle: (id: string) => void;
  dangerOutline?: boolean;
}

export const ActionChecklist: React.FC<ActionChecklistProps> = ({
  title,
  badgeText,
  badgeVariant,
  items,
  onToggle,
  dangerOutline = false,
}) => {
  const tagStyles: Record<ActionItem['tag'], string> = {
    IMMEDIATE: 'bg-red-50 text-red-700',
    SAFETY: 'bg-amber-50 text-amber-700',
    HIGH: 'bg-blue-50 text-blue-700',
    COORDINATION: 'bg-teal-50 text-teal-700',
    AVOID: 'bg-red-50 text-red-700',
  };

  return (
    <div
      className={`bg-white rounded-xl p-5 border ${
        dangerOutline ? 'border-red-300' : 'border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className={`text-xs font-bold uppercase tracking-wider ${
            dangerOutline ? 'text-red-700' : 'text-slate-900'
          }`}
        >
          {title}
        </h3>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
            badgeVariant === 'red'
              ? 'bg-red-50 text-red-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          {badgeText}
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <label
            key={item.id}
            className="flex items-center justify-between gap-3 py-3 cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={item.completed}
                onClick={() => onToggle(item.id)}
                className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                  item.completed
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-slate-300 group-hover:border-blue-400'
                }`}
              >
                {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
              </button>
              <span
                className={`text-xs ${
                  item.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                }`}
              >
                {item.label}
              </span>
            </div>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide shrink-0 ${
                tagStyles[item.tag]
              }`}
            >
              {item.tag}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};

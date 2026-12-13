import React from 'react';
import { useParams } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { VerificationNotice } from '../components/VerificationNotice';
import { ActionChecklist } from '../components/ActionChecklist';
import { LoadingState } from '../components/StateViews';
import { useIncidents } from '../context/IncidentContext';

export const ActionPlannerPage: React.FC = () => {
  const { id } = useParams();
  const { incidents, activeIncident, incidentsLoading, toggleActionItem } = useIncidents();

  if (incidentsLoading) {
    return (
      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar
          breadcrumbs={[
            { label: 'LIFEBridge AI', to: '/' },
            { label: 'Response Planner' },
          ]}
        />
        <main className="p-4 sm:p-6 max-w-[1100px] w-full mx-auto">
          <LoadingState message="Loading action plan from Firestore..." />
        </main>
      </div>
    );
  }

  const incident =
    (id ? incidents.find((i) => i.id === id) : activeIncident) || activeIncident;

  const total = incident.actionPlan.length;
  const completed = incident.actionPlan.filter((a) => a.completed).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const immediateItems = incident.actionPlan.filter((a) => a.section === 'IMMEDIATE');
  const nextStepsItems = incident.actionPlan.filter((a) => a.section === 'NEXT_STEPS');
  const avoidItems = incident.actionPlan.filter((a) => a.section === 'AVOID');

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: 'Response Planner' },
        ]}
      />

      <main className="p-4 sm:p-6 space-y-4 max-w-[1100px] w-full mx-auto">
        <VerificationNotice
          variant="info"
          message="These are example safety recommendations, not operational instructions for untrained rescuers."
        />

        {/* Header & Progress */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-blue-600">{incident.id}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-50 text-red-700">
                  {incident.urgency} {incident.category.split(' ')[0].toUpperCase()}
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900">AI Action Planner</h1>
            </div>

            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(window.location.href)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Action Plan</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">
                Checklist Completion Progress
              </span>
              <span className="font-semibold text-blue-600">
                {completed} of {total} completed ({percent}%)
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>

        <ActionChecklist
          title="Immediate Actions"
          badgeText="PRIORITY: IMMEDIATE"
          badgeVariant="red"
          items={immediateItems}
          onToggle={(actionId) => toggleActionItem(incident.id, actionId)}
        />

        <ActionChecklist
          title="Next Steps"
          badgeText="PRIORITY: HIGH"
          badgeVariant="blue"
          items={nextStepsItems}
          onToggle={(actionId) => toggleActionItem(incident.id, actionId)}
        />

        <ActionChecklist
          title="Actions to Avoid"
          badgeText="DO NOT ATTEMPT"
          badgeVariant="red"
          items={avoidItems}
          onToggle={(actionId) => toggleActionItem(incident.id, actionId)}
          dangerOutline
        />
      </main>
    </div>
  );
};

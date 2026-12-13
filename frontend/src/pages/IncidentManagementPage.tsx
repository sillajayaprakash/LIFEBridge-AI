import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { PageHeader } from '../components/PageHeader';
import { IncidentTable } from '../components/IncidentTable';
import { EmptyState } from '../components/StateViews';
import { useIncidents } from '../context/IncidentContext';

export const IncidentManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { incidents } = useIncidents();

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState('24h');

  const filtered = incidents.filter((inc) => {
    if (categoryFilter !== 'ALL' && inc.category !== categoryFilter) return false;
    if (urgencyFilter !== 'ALL' && inc.urgency !== urgencyFilter) return false;
    if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: 'Incident Management' },
        ]}
        showSearch={false}
      />

      <main className="p-4 sm:p-6 space-y-4 max-w-[1320px] w-full mx-auto">
        <PageHeader
          title="Incident Management"
          subtitle="Filter, triage, and inspect active and resolved emergency reports. Click any row to open its full profile."
          actions={
            <button
              type="button"
              onClick={() => navigate('/report')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Report New Incident</span>
            </button>
          }
        />

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="ALL">All Categories</option>
              <option value="Flood Emergency">Flood Emergency</option>
              <option value="Fire & Electrical">Fire & Electrical</option>
              <option value="Road & Structural">Road & Structural</option>
              <option value="Medical & Evacuation">Medical & Evacuation</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Urgency
            </label>
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="ALL">All Urgency Levels</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="MODERATE">MODERATE</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active Response">Active Response</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Verified Closed">Verified Closed</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="24h">Last 24 Hours (Dec 13, 2026)</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {filtered.length > 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <IncidentTable
              incidents={filtered}
              actionLabel="Open Details"
              showReportedTime
            />
          </div>
        ) : (
          <EmptyState
            title="No matching incidents"
            description="Try adjusting your category, urgency, or status filters."
          />
        )}
      </main>
    </div>
  );
};

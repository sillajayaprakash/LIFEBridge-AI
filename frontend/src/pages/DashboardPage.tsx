import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  AlertOctagon,
  Briefcase,
  CheckCircle2,
  Bell,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  ResponsiveContainer,
  Cell,
  Tooltip,
} from 'recharts';
import { TopNavbar } from '../components/TopNavbar';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { MapPanel } from '../components/MapPanel';
import { IncidentTable } from '../components/IncidentTable';
import { LoadingState, EmptyState } from '../components/StateViews';
import { useIncidents } from '../context/IncidentContext';

const CATEGORY_COLORS: Record<string, string> = {
  'Flood Emergency': '#2563EB',
  'Medical & Evacuation': '#0D9488',
  'Fire & Electrical': '#DC2626',
  'Road & Structural': '#D97706',
};

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { apiIncidents, incidentsLoading, setActiveIncidentId } = useIncidents();

  const totalCount = apiIncidents.length;
  const criticalCount = apiIncidents.filter((i) => i.urgency === 'CRITICAL').length;
  const activeCount = apiIncidents.filter(
    (i) => i.status === 'Active Response' || i.status === 'Dispatched'
  ).length;
  const resolvedCount = apiIncidents.filter(
    (i) => i.status === 'Resolved' || i.status === 'Verified Closed'
  ).length;
  const resolvedPct =
    totalCount > 0 ? ((resolvedCount / totalCount) * 100).toFixed(1) : '0.0';

  const volumeByDay = apiIncidents.reduce<Record<string, number>>((acc, inc) => {
    const label = inc.reportedDate.slice(0, 6);
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});
  const liveVolumeData = Object.entries(volumeByDay).map(([day, count]) => ({
    day,
    count,
  }));

  const categoryCounts = apiIncidents.reduce<Record<string, number>>((acc, inc) => {
    acc[inc.category] = (acc[inc.category] ?? 0) + 1;
    return acc;
  }, {});
  const liveCategories = Object.entries(categoryCounts).map(([name, count]) => ({
    name,
    count,
    percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    color: CATEGORY_COLORS[name] ?? '#64748B',
  }));

  const mapMarkers = apiIncidents
    .filter((inc) => inc.analysis.location.coordinates !== null)
    .map((inc) => ({
      id: inc.id,
      lat: inc.analysis.location.coordinates!.lat,
      lng: inc.analysis.location.coordinates!.lng,
      color:
        inc.status === 'Resolved' || inc.status === 'Verified Closed'
          ? ('teal' as const)
          : inc.urgency === 'CRITICAL'
          ? ('red' as const)
          : ('amber' as const),
      label: `${inc.id} • ${inc.urgency}`,
      sublabel: inc.title,
    }));

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar breadcrumbs={[{ label: 'LIFEBridge AI', to: '/' }, { label: 'Overview' }]} />

      <main className="p-4 sm:p-6 space-y-5 max-w-[1400px] w-full mx-auto">
        <PageHeader
          eyebrow={
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>LIVE FIRESTORE DATA</span>
            </div>
          }
          title="Good morning, here's your response overview."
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

        {/* Stats Row */}
        {incidentsLoading ? (
          <LoadingState message="Loading live Firestore statistics..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Incidents"
              value={totalCount}
              subtext="Live Firestore"
              icon={<FileText className="w-4 h-4 text-blue-600" />}
            />
            <StatCard
              label="Critical Incidents"
              value={criticalCount}
              valueColor="text-red-600"
              subtextBadge={`${criticalCount} critical`}
              icon={<AlertOctagon className="w-4 h-4 text-red-600" />}
            />
            <StatCard
              label="Active Response Cases"
              value={activeCount}
              subtext="Active / Dispatched"
              icon={<Briefcase className="w-4 h-4 text-amber-600" />}
            />
            <StatCard
              label="Resolved Incidents"
              value={resolvedCount}
              valueColor="text-teal-600"
              subtext={`${resolvedPct}% closed`}
              icon={<CheckCircle2 className="w-4 h-4 text-teal-600" />}
            />
          </div>
        )}

        {/* Map + Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ChartCard
              title="Live Incident Map"
              subtitle="Click any severity marker to inspect incident summary"
              rightLabel={
                <div className="flex items-center gap-3 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-600" /> Critical
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Moderate
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-teal-600" /> Resolved
                  </span>
                </div>
              }
            >
              <MapPanel
                markers={mapMarkers}
                heightClass="h-[310px]"
                onMarkerClick={(id) => {
                  setActiveIncidentId(id);
                  navigate(`/incidents/${id}`);
                }}
              />
            </ChartCard>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <ChartCard
              title="Incident Statistics"
              subtitle="Live Firestore reported volume"
            >
              {liveVolumeData.length === 0 ? (
                <EmptyState
                  title="No incident statistics yet"
                  description="Reported incidents will appear here."
                />
              ) : (
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={liveVolumeData}>
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                      />
                      <Tooltip
                        cursor={{ fill: '#f1f5f9' }}
                        contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {liveVolumeData.map((entry) => (
                          <Cell key={entry.day} fill="#2563EB" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Emergency Category Distribution">
              {liveCategories.length === 0 ? (
                <EmptyState
                  title="No category data yet"
                  description="Categories are calculated from live Firestore incidents."
                />
              ) : (
                <div className="space-y-3">
                  {liveCategories.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{cat.name}</span>
                        <span className="text-slate-500 font-medium">
                          {cat.percentage}% ({cat.count})
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ChartCard>
          </div>
        </div>

        {/* Recent Incident Reports */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Incident Reports
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Sample demonstration data prioritized by Gemini AI urgency assessment
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/incidents')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View all incidents
            </button>
          </div>
          {apiIncidents.length > 0 ? (
            <IncidentTable incidents={apiIncidents} actionLabel="Inspect" />
          ) : (
            <div className="p-4">
              <EmptyState
                title="No live incidents in Firestore yet"
                description="Submit a new emergency report to see live incidents here."
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

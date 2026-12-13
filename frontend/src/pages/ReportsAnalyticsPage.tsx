import React, { useEffect, useState } from 'react';
import { Download, Code2, Share2, Copy } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { TopNavbar } from '../components/TopNavbar';
import { PageHeader } from '../components/PageHeader';
import { ChartCard } from '../components/ChartCard';
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews';
import { useIncidents } from '../context/IncidentContext';
import { reportService, type AnalyticsSummary } from '../services/reportService';

export const ReportsAnalyticsPage: React.FC = () => {
  const { activeIncident } = useIncidents();
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await reportService.getAnalytics({
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        });
        if (active) {
          setAnalytics(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load analytics.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  const jsonPreview = {
    incident_id: activeIncident.id,
    category: activeIncident.category,
    urgency: activeIncident.urgency,
    confidence: activeIncident.analysis.confidence,
    location: activeIncident.location,
    status: activeIncident.status,
    notice: 'AI-generated assessment. Details have not been independently verified.',
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(jsonPreview, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeIncident.id}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildSanitizedSummary = () =>
    `LIFEBridge AI Briefing (${activeIncident.id})\nCategory: ${activeIncident.category}\nUrgency: ${activeIncident.urgency}\nLocation: ${activeIncident.location}\nNotice: AI-generated assessment. Details have not been independently verified.`;

  const handleCopySummary = async () => {
    setShareFeedback(null);
    const summary = buildSanitizedSummary();
    try {
      if (!navigator.clipboard?.writeText) {
        setShareFeedback('Clipboard API is unavailable in this browser.');
        return;
      }
      await navigator.clipboard.writeText(summary);
      setShareFeedback('Sanitized report summary copied to clipboard.');
    } catch (err) {
      setShareFeedback(
        err instanceof Error
          ? `Unable to copy summary: ${err.message}`
          : 'Unable to copy summary.'
      );
    }
  };

  const handleShare = async () => {
    setShareFeedback(null);
    const shareText = buildSanitizedSummary();

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: `LIFEBridge AI — ${activeIncident.id}`,
          text: shareText,
        });
        setShareFeedback('Report summary shared.');
      } else {
        await handleCopySummary();
      }
    } catch (err) {
      setShareFeedback(
        err instanceof Error ? `Share cancelled: ${err.message}` : 'Share failed.'
      );
    }
  };

  const totalIncidents = analytics?.totalIncidents ?? 0;
  const criticalCount = analytics?.byUrgency.CRITICAL ?? 0;
  const moderateCount = analytics?.byUrgency.MODERATE ?? 0;
  const lowCount = analytics?.byUrgency.LOW ?? 0;
  const resolutionRate = analytics?.resolutionRate ?? 0;
  const trendsData = analytics?.trends ?? [];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: 'Reports & Analytics' },
        ]}
        showSearch={false}
      />

      <main className="p-4 sm:p-6 space-y-4 max-w-[1280px] w-full mx-auto">
        <PageHeader
          title="Smart Reports & Analytics"
          subtitle="Operational trends, priority distribution, and structured exportable incident briefings."
          actions={
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Report Summary</span>
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Report</span>
              </button>
            </>
          }
        />

        {/* Date Range Filter */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-700">Date Range:</span>
          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            aria-label="End date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700"
          />
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="text-blue-600 hover:text-blue-800 font-semibold"
            >
              Reset
            </button>
          )}
        </div>

        {shareFeedback && (
          <div className="px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-800 font-medium">
            {shareFeedback}
          </div>
        )}

        {error && <ErrorState message={error} />}
        {loading && <LoadingState message="Loading live analytics..." />}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="text-xs text-slate-500 font-medium">Total Incidents</div>
            <div className="text-3xl font-bold text-slate-900 mt-1">{totalIncidents}</div>
            <div className="text-[11px] text-blue-600 font-medium mt-2">
              Live Firestore aggregation
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="text-xs text-slate-500 font-medium">Priority Distribution</div>
            <div className="text-3xl font-bold text-red-600 mt-1">
              {criticalCount} Critical
            </div>
            <div className="text-[11px] text-slate-500 mt-2">
              {moderateCount} Moderate • {lowCount} Low
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="text-xs text-slate-500 font-medium">Response Resolution Rate</div>
            <div className="text-3xl font-bold text-teal-600 mt-1">{resolutionRate}%</div>
            <div className="text-[11px] text-slate-500 mt-2">
              {analytics?.resolvedCount ?? 0} Resolved • {analytics?.unresolvedCount ?? 0} Unresolved
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-4">
            <ChartCard title="Incident Trends">
              {trendsData.length === 0 ? (
                <EmptyState
                  title="No incident trends in range"
                  description="Adjust the date range or report an incident to view trends."
                />
              ) : (
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendsData}>
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                      />
                      <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#2563EB"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#2563EB' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Resource Associations">
              <div className="text-xs text-slate-600">
                Total linked resources across incidents:{' '}
                <span className="font-semibold text-slate-900">
                  {analytics?.resourceAssociations ?? 0}
                </span>
              </div>
            </ChartCard>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  DETAILED REPORT PREVIEW
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {activeIncident.id} — {activeIncident.category} Briefing
                </h2>
              </div>
              <span className="text-xs text-slate-400">{activeIncident.reportedDate}</span>
            </div>

            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">Summary:</strong>{' '}
                {activeIncident.originalReport}
              </p>
              <p>
                <strong className="text-slate-900">Gemini Assessment:</strong>{' '}
                {activeIncident.urgency} urgency (
                {Math.round(activeIncident.analysis.confidence * 100)}% confidence).{' '}
                {activeIncident.analysis.summary}
              </p>
              <p>
                <strong className="text-slate-900">Notice:</strong> AI-generated assessment.
                Details have not been independently verified.
              </p>
            </div>

            <pre className="bg-[#0B1221] text-slate-200 rounded-xl p-4 text-xs overflow-x-auto font-mono leading-relaxed">
              {JSON.stringify(jsonPreview, null, 2)}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
};

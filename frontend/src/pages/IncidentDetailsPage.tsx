import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Pause } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { UrgencyBadge } from '../components/Badges';
import { Timeline } from '../components/Timeline';
import { useIncidents } from '../context/IncidentContext';

export const IncidentDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { incidents, activeIncident, resources } = useIncidents();
  const [playing, setPlaying] = useState(false);

  const incident =
    (id ? incidents.find((i) => i.id === id) : activeIncident) || activeIncident;

  const imageEvidence = incident.evidence.find((e) => e.type === 'image');
  const audioEvidence = incident.evidence.find((e) => e.type === 'audio');
  const linkedResources = resources.filter((r) =>
    incident.linkedResourceIds.includes(r.id)
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        leftContent={
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => navigate('/incidents')}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Incidents</span>
            </button>
            <span className="text-slate-300">|</span>
            <span className="font-semibold text-blue-600">{incident.id}</span>
          </div>
        }
        rightContent={
          <div className="hidden sm:flex items-center gap-2">
            {incident.isUnverified && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                Unverified Report
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              Assigned: {incident.status}
            </span>
          </div>
        }
      />

      <main className="p-4 sm:p-6 space-y-4 max-w-[1280px] w-full mx-auto">
        {/* Title Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <UrgencyBadge urgency={incident.urgency} variant="solid" />
              <span className="text-xs text-slate-500">
                {incident.category} • {incident.location}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{incident.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/planner/${incident.id}`)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              Open Action Planner
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
            >
              Export Report
            </button>
          </div>
        </div>

        {/* Main 2-column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-4">
            {/* Original User Report & Evidence */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">
                Original User Report & Evidence
              </h2>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                &ldquo;{incident.originalReport}&rdquo;
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 mb-2">
                    Attached Photograph
                  </div>
                  {imageEvidence ? (
                    <img
                      src={imageEvidence.url}
                      alt={imageEvidence.name}
                      className="w-full h-36 object-cover rounded-lg border border-slate-200"
                    />
                  ) : (
                    <div className="h-36 rounded-lg bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                      No photograph attached
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-[11px] font-medium text-slate-500 mb-2">
                    Attached Voice Recording
                  </div>
                  {audioEvidence ? (
                    <div className="rounded-lg border border-slate-200 p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPlaying((p) => !p)}
                          className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0"
                          aria-label="Play voice recording"
                        >
                          {playing ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" />
                          )}
                        </button>
                        <div className="flex-1 space-y-1">
                          <div className="text-xs font-medium text-slate-700 truncate">
                            {audioEvidence.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {audioEvidence.sizeLabel}
                            {audioEvidence.durationSeconds
                              ? ` • 00:${String(audioEvidence.durationSeconds).padStart(2, '0')}`
                              : ''}
                          </div>
                        </div>
                      </div>
                      {audioEvidence.transcriptNote && (
                        <p className="text-[11px] text-slate-500">
                          {audioEvidence.transcriptNote}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="h-36 rounded-lg bg-slate-100 flex items-center justify-center text-xs text-slate-500">
                      No audio evidence uploaded.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Gemini Structured Analysis */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Gemini-Generated Structured Analysis
                </h2>
                <span className="text-xs font-semibold text-blue-600">
                  {Math.round(incident.analysis.confidence * 100)}% Confidence
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {incident.analysis.summary}
              </p>

              <div className="pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-900 mb-2">
                  Action Recommendations
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {incident.analysis.immediate_actions.slice(0, 3).map((act) => (
                    <li key={act}>{act}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">
                Incident Timeline
              </h2>
              <Timeline events={incident.timeline} />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Linked Resource References
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2.5">
                {linkedResources.map((res) => (
                  <div
                    key={res.id}
                    className="p-3 rounded-lg border border-slate-200 flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        {res.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {res.distanceKm} km • {res.sourceDomain}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700">
                      VERIFIED
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

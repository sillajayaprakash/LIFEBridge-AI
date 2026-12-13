import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GitBranch, MapPin, HelpCircle, ArrowRight } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { VerificationNotice } from '../components/VerificationNotice';
import { UrgencyBadge } from '../components/Badges';
import { useIncidents } from '../context/IncidentContext';

export const IncidentAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { incidents, activeIncident } = useIncidents();

  const incident =
    (id ? incidents.find((i) => i.id === id) : activeIncident) || activeIncident;
  const { analysis } = incident;
  const imageEvidence = incident.evidence.find((e) => e.type === 'image');

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[{ label: 'LIFEBridge AI', to: '/' }, { label: 'AI Analysis' }]}
      />

      <main className="p-4 sm:p-6 space-y-4 max-w-[1280px] w-full mx-auto">
        <VerificationNotice message="AI-generated assessment. Details have not been independently verified." />

        {/* Header Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-blue-600">{incident.id}</span>
              <UrgencyBadge urgency={analysis.urgency} variant="solid" />
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700">
                {analysis.category}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">AI Incident Analysis</h1>
            <p className="text-xs text-slate-500">
              Reported scenario: &ldquo;{incident.originalReport}&rdquo;
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/planner/${incident.id}`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Open Action Planner</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/resources')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              <span>Find Resources</span>
            </button>
          </div>
        </div>

        {/* Primary Assessment Banner */}
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
          <div className="text-xs font-bold text-red-700 flex items-center gap-1.5 mb-1">
            <span>*</span>
            <span>Gemini AI Primary Assessment</span>
          </div>
          <p className="text-xs font-medium text-red-900 leading-relaxed">
            &ldquo;{analysis.summary}&rdquo;
          </p>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-[11px] text-slate-500 font-medium">Risk Level</div>
            <div className="text-lg font-bold text-red-600 mt-1">
              {analysis.urgency} ({analysis.riskScore} / 10)
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Immediate life-safety threat</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-[11px] text-slate-500 font-medium">
              AI Interpretation Confidence
            </div>
            <div className="text-lg font-bold text-blue-600 mt-1">
              {Math.round(analysis.confidence * 100)}% Confidence
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Corroborated by text + photo
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-[11px] text-slate-500 font-medium">
              Potentially Affected People
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1">
              {analysis.affected_people.estimate ?? 'Not established'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {analysis.affected_people.basis}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-[11px] text-slate-500 font-medium">Location Information</div>
            <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">
              {analysis.location.description}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {analysis.location.coordinates
                ? `${analysis.location.coordinates.lat}° N, ${analysis.location.coordinates.lng}° E`
                : 'Coordinates not provided'}
            </div>
          </div>
        </div>

        {/* Lower 2-Column Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 mb-2">
                  Incident Overview & AI Explanation
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {analysis.explanation}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-800 mb-2">Detected Hazards</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.hazards.map((hazard) => (
                    <span
                      key={hazard}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200"
                    >
                      {hazard}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Missing Information Needed
                </h2>
              </div>
              <ul className="space-y-2">
                {analysis.missing_information.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="w-3.5 h-3.5 rounded-full border border-amber-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">Analyzed Evidence</h2>
              {imageEvidence ? (
                <img
                  src={imageEvidence.url}
                  alt={imageEvidence.name}
                  className="w-full h-48 object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="h-48 rounded-lg bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                  No image evidence attached
                </div>
              )}

              {analysis.visualExtractionSummary && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-800">
                    Visual Extraction Summary
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {analysis.visualExtractionSummary}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate(`/incidents/${incident.id}`)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>View Full Incident Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

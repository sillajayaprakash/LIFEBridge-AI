import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Crosshair, Sparkles, Wand2 } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { PageHeader } from '../components/PageHeader';
import { EvidenceUploader } from '../components/EvidenceUploader';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { ErrorState, LoadingState } from '../components/StateViews';
import { VerificationNotice } from '../components/VerificationNotice';
import { useIncidents } from '../context/IncidentContext';
import { incidentService } from '../services/incidentService';
import { evidenceService } from '../services/evidenceService';
import type { IncidentCategory } from '../types/incident';

export const ReportIncidentPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshIncidents, setActiveIncidentId } = useIncidents();

  const [category, setCategory] = useState<IncidentCategory>('Flood Emergency');
  const [reportLanguage, setReportLanguage] = useState<'EN' | 'HI'>('EN');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Sector 14, Near Municipal Primary School');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [files, setFiles] = useState<{ name: string; sizeLabel: string; file?: File }[]>([]);
  const [audioFile, setAudioFile] = useState<{ name: string; file?: File } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoadFloodScenario = () => {
    setCategory('Flood Emergency');
    setReportLanguage('EN');
    setDescription(
      'Children are trapped near a school because of flooding. Roads are blocked and water levels are rising.'
    );
    setLocation('Sector 14, Near Municipal Primary School');
    setError(null);
  };

  const handlePinLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setCoords({ lat, lng });
        setLocation(`Pinned Coordinates (${lat}, ${lng})`);
        setError(null);
      },
      (err) => {
        setError(`Unable to get current location: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAnalyze = async () => {
    if (description.trim().length < 5) {
      setError('Please enter a situation description (at least 5 characters).');
      return;
    }
    if (location.trim().length < 2) {
      setError('Please provide a location or landmark.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const created = await incidentService.create({
        category,
        description: description.trim(),
        language: reportLanguage,
        location: location.trim(),
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
      });

      const uploadTargets: File[] = [];
      for (const item of files) {
        if (item.file) uploadTargets.push(item.file);
      }
      if (audioFile?.file) {
        uploadTargets.push(audioFile.file);
      }

      for (const file of uploadTargets) {
        await evidenceService.upload(created.id, file);
      }

      await incidentService.analyze(created.id);
      await refreshIncidents();
      setActiveIncidentId(created.id);
      navigate(`/analysis/${created.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit incident.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: 'Report an Incident' },
        ]}
      />

      <main className="p-4 sm:p-6 space-y-5 max-w-[1100px] w-full mx-auto">
        <PageHeader
          title="Report an Emergency"
          subtitle="Submit text, photos, screenshots, or voice recordings. Gemini AI structures the report for immediate coordination."
          actions={
            <button
              type="button"
              onClick={handleLoadFloodScenario}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Load Flood Scenario</span>
            </button>
          }
        />

        {error && <ErrorState message={error} />}
        {submitting && <LoadingState message="Saving incident and uploading evidence..." />}

        <VerificationNotice
          variant="warning"
          message="Evidence Privacy Notice: On the Filestack free plan, uploaded files may be publicly accessible via their handle. Do not upload sensitive personal documents."
        />

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Incident Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="Flood Emergency">Flood Emergency</option>
                <option value="Fire & Electrical">Fire & Electrical</option>
                <option value="Road & Structural">Road & Structural</option>
                <option value="Medical & Evacuation">Medical & Evacuation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Report Language
              </label>
              <select
                value={reportLanguage}
                onChange={(e) => setReportLanguage(e.target.value as 'EN' | 'HI')}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="EN">English (Auto-detect Hindi supported)</option>
                <option value="HI">Hindi (हिंदी)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Situation Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what is happening. You can write in English or Hindi..."
              className="w-full px-3 py-2.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Include number of people affected, hazards, road access, and immediate needs.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Location & Landmark
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <MapPin className="w-3.5 h-3.5 text-red-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handlePinLocation}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 shrink-0"
              >
                <Crosshair className="w-3.5 h-3.5 text-blue-600" />
                <span>Pin Current Location</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Upload Image or Screenshot
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 mb-3">
              Attach photos of flooding, damage, or messaging screenshots.
            </p>
            <EvidenceUploader
              files={files}
              onAddFile={(file) =>
                setFiles((prev) => [
                  ...prev,
                  {
                    name: file.name,
                    sizeLabel: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
                    file,
                  },
                ])
              }
              onRemoveFile={(idx) =>
                setFiles((prev) => prev.filter((_, i) => i !== idx))
              }
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Voice Recording & Audio Upload
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 mb-3">
              Record a live voice report in English or Hindi, or upload an audio clip.
            </p>
            <VoiceRecorder
              attachedAudioName={audioFile?.name ?? null}
              onAudioAttached={(name, file) => setAudioFile({ name, file })}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Gemini Multimodal Triage
              </div>
              <div className="text-[11px] text-slate-500">
                Saves incident and uploads attached evidence to the backend.
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={handleAnalyze}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{submitting ? 'Submitting...' : 'Analyze with Gemini AI'}</span>
          </button>
        </div>
      </main>
    </div>
  );
};

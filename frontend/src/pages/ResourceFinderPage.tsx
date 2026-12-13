import React, { useEffect, useState } from 'react';
import { MapPin, Link2, Check, Plus, ShieldCheck, XCircle } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { VerificationNotice } from '../components/VerificationNotice';
import { ResourceCard } from '../components/ResourceCard';
import { MapPanel } from '../components/MapPanel';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { resourceService, type BackendResource } from '../services/resourceService';
import type { EmergencyResource, ResourceCategory } from '../types/incident';

const CATEGORIES: ('All Resources' | ResourceCategory)[] = [
  'All Resources',
  'Hospitals',
  'Emergency Services',
  'Shelters',
  'NGOs',
  'Relief Centers',
];

function mapBackendResource(r: BackendResource): EmergencyResource {
  let domain: string | null = null;
  if (r.sourceUrl) {
    try {
      domain = new URL(r.sourceUrl).hostname;
    } catch {
      domain = r.sourceUrl;
    }
  }
  return {
    id: r.id,
    name: r.name,
    category: (r.category as ResourceCategory) || 'Relief Centers',
    address: r.address,
    distanceKm: r.distanceKm ?? null,
    verified: r.verificationStatus === 'VERIFIED_OFFICIAL',
    sourceUrl: r.sourceUrl,
    sourceDomain: domain,
    lastVerified: r.lastVerifiedAt,
    coordinates: { x: 50, y: 50 },
  };
}

export const ResourceFinderPage: React.FC = () => {
  const { resources: demoResources, activeIncident } = useIncidents();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [selectedCategory, setSelectedCategory] = useState<'All Resources' | ResourceCategory>(
    'All Resources'
  );
  const [locationQuery, setLocationQuery] = useState('Sector 14, New Delhi');
  const [rawApiResources, setRawApiResources] = useState<BackendResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [linkedIds, setLinkedIds] = useState<string[]>([]);

  // Submit resource form
  const [showForm, setShowForm] = useState(false);
  const [resName, setResName] = useState('');
  const [resCategory, setResCategory] = useState('NGO and Relief Center');
  const [resAddress, setResAddress] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resSourceUrl, setResSourceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadResources = async () => {
    try {
      setLoading(true);
      const res = await resourceService.list();
      setRawApiResources(res.resources);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResources();
  }, []);

  const isDemoMode = rawApiResources.length === 0;
  const displayResources: EmergencyResource[] = isDemoMode
    ? demoResources
    : rawApiResources.map(mapBackendResource);

  const filteredResources = displayResources.filter((r) =>
    selectedCategory === 'All Resources' ? true : r.category === selectedCategory
  );

  const handleSubmitResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName.trim() || !resAddress.trim() || !resSourceUrl.trim()) {
      setError('Resource name, address, and official source URL are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      await resourceService.create({
        name: resName.trim(),
        category: resCategory,
        address: resAddress.trim(),
        phone: resPhone.trim() || null,
        sourceUrl: resSourceUrl.trim(),
      });
      setFeedback(
        'Resource submitted as PENDING_VERIFICATION. Submission does not mean official verification.'
      );
      setResName('');
      setResAddress('');
      setResPhone('');
      setResSourceUrl('');
      setShowForm(false);
      await loadResources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit resource.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (
    id: string,
    status: 'VERIFIED_OFFICIAL' | 'REJECTED',
    sourceUrl?: string | null
  ) => {
    setError(null);
    setFeedback(null);
    try {
      await resourceService.verify(id, {
        verificationStatus: status,
        ...(status === 'VERIFIED_OFFICIAL' && sourceUrl ? { sourceUrl } : {}),
      });
      setFeedback(`Resource ${id} marked as ${status}.`);
      await loadResources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const handleAssociate = async (resourceId: string) => {
    try {
      await resourceService.associateWithIncident(activeIncident.id, resourceId);
      setLinkedIds((prev) => [...prev, resourceId]);
    } catch {
      setLinkedIds((prev) => [...prev, resourceId]);
    }
  };

  const mapMarkers = [
    {
      id: 'incident-site',
      lat: 28.6139,
      lng: 77.209,
      color: 'red' as const,
      label: 'Incident Site',
    },
    ...filteredResources.map((r) => ({
      id: r.id,
      lat: 28.6139 + (r.coordinates.y - 50) * 0.001,
      lng: 77.209 + (r.coordinates.x - 50) * 0.001,
      color: r.verified ? ('teal' as const) : ('amber' as const),
      label: r.name,
      sublabel: r.verified ? 'Verified Official' : 'Unverified / Pending',
    })),
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: 'Resource Finder' },
        ]}
        showSearch={false}
      />

      <main className="p-4 sm:p-6 space-y-4 max-w-[1280px] w-full mx-auto">
        <VerificationNotice message="Always confirm availability and contact information directly with the organization." />

        {error && <ErrorState message={error} />}
        {feedback && (
          <div className="px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-800 font-medium">
            {feedback}
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Emergency Resource Finder</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {isDemoMode
                  ? 'Showing DEMO resources (no live resources in Firestore yet).'
                  : 'Live Firestore resources. Official verified agencies are clearly distinguished from pending or unverified listings.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-56">
                <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowForm((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Submit Resource for Verification</span>
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmitResource}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
            >
              <div className="text-xs font-semibold text-slate-900">
                Submit Resource for Verification (starts as PENDING_VERIFICATION)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Organization / Resource Name *"
                  value={resName}
                  onChange={(e) => setResName(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                />
                <select
                  value={resCategory}
                  onChange={(e) => setResCategory(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                >
                  <option value="Hospital">Hospital</option>
                  <option value="Fire and Rescue">Fire and Rescue</option>
                  <option value="Disaster Management">Disaster Management</option>
                  <option value="Shelter">Shelter</option>
                  <option value="NGO and Relief Center">NGO and Relief Center</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Address / Service Area *"
                  value={resAddress}
                  onChange={(e) => setResAddress(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                />
                <input
                  type="url"
                  required
                  placeholder="Official Source URL (https://...) *"
                  value={resSourceUrl}
                  onChange={(e) => setResSourceUrl(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {submitting ? 'Submitting...' : 'Submit for Review'}
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading emergency resources..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Nearby Support Map</h2>
                <span className="text-[11px] font-medium text-teal-700">
                  Teal = Verified Official
                </span>
              </div>
              <MapPanel markers={mapMarkers} heightClass="h-[360px]" />
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
              {filteredResources.map((res) => {
                const isLinked = linkedIds.includes(res.id);
                const raw = rawApiResources.find((r) => r.id === res.id);
                return (
                  <div key={res.id} className="space-y-1.5">
                    {isDemoMode && (
                      <div className="inline-block px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold uppercase">
                        DEMO
                      </div>
                    )}
                    <ResourceCard resource={res} />
                    {isAdmin && raw && raw.verificationStatus === 'PENDING_VERIFICATION' && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void handleVerify(raw.id, 'VERIFIED_OFFICIAL', raw.sourceUrl)
                          }
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleVerify(raw.id, 'REJECTED')}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleAssociate(res.id)}
                      disabled={isLinked}
                      className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        isLinked
                          ? 'bg-teal-50 border-teal-200 text-teal-700'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isLinked ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Linked to {activeIncident.id}</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Link to {activeIncident.id}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

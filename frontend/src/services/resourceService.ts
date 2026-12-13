import { apiFetch } from './apiClient';

export interface BackendResource {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  officialWebsite: string | null;
  sourceUrl: string | null;
  verificationStatus:
    | 'VERIFIED_OFFICIAL'
    | 'UNVERIFIED'
    | 'PENDING_VERIFICATION'
    | 'REJECTED';
  lastVerifiedAt: string | null;
  availabilityStatus: 'AVAILABLE' | 'LIMITED' | 'UNCONFIRMED' | 'UNAVAILABLE';
  notes: string | null;
  distanceKm?: number | null;
  createdAt: string;
  updatedAt: string;
}

export const resourceService = {
  async list(params?: {
    category?: string;
    verificationStatus?: string;
    availabilityStatus?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ resources: BackendResource[]; total: number }> {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.verificationStatus) qs.set('verificationStatus', params.verificationStatus);
    if (params?.availabilityStatus) qs.set('availabilityStatus', params.availabilityStatus);
    if (params?.search) qs.set('search', params.search);
    if (params?.limit !== undefined) qs.set('limit', String(params.limit));
    if (params?.offset !== undefined) qs.set('offset', String(params.offset));

    const query = qs.toString();
    return apiFetch<{ resources: BackendResource[]; total: number }>(
      `/api/resources${query ? `?${query}` : ''}`
    );
  },

  async nearby(lat?: number, lng?: number): Promise<BackendResource[]> {
    const qs =
      lat !== undefined && lng !== undefined ? `?lat=${lat}&lng=${lng}` : '';
    const res = await apiFetch<{ resources: BackendResource[] }>(
      `/api/resources/nearby${qs}`
    );
    return res.resources ?? [];
  },

  async associateWithIncident(incidentId: string, resourceId: string): Promise<void> {
    await apiFetch(`/api/incidents/${incidentId}/resources`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceId }),
    });
  },

  async create(payload: {
    name: string;
    category: string;
    address: string;
    sourceUrl?: string | null;
    phone?: string | null;
  }): Promise<BackendResource> {
    const res = await apiFetch<{ resource: BackendResource }>('/api/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.resource;
  },

  async verify(
    id: string,
    payload: {
      verificationStatus: 'VERIFIED_OFFICIAL' | 'REJECTED';
      sourceUrl?: string;
    }
  ): Promise<BackendResource> {
    const res = await apiFetch<{ resource: BackendResource }>(
      `/api/resources/${id}/verify`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    return res.resource;
  },

  async removeFromIncident(incidentId: string, resourceId: string): Promise<void> {
    await apiFetch(`/api/incidents/${incidentId}/resources/${resourceId}`, {
      method: 'DELETE',
    });
  },
};

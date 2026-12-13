import { apiFetch } from './apiClient';
import type { IncidentCategory, IncidentStatus, UrgencyLevel } from '../types/incident';

export interface BackendEvidence {
  id: string;
  incidentId: string;
  type: 'image' | 'audio';
  originalName: string;
  storedFilename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface BackendGeminiAnalysis {
  category: string;
  urgency: UrgencyLevel;
  confidence: number;
  summary: string;
  language_detected: string;
  location: {
    reported_location: string | null;
    coordinates: { lat: number; lng: number } | null;
    verified: boolean;
  };
  affected_people: {
    reported_count: number | null;
    estimated_count: number | null;
    vulnerable_groups: string[];
  };
  hazards: Array<{
    name: string;
    evidence: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  evidence_summary: {
    text_analyzed: boolean;
    images_analyzed: boolean;
    audio_analyzed: boolean;
    observations: string[];
  };
  missing_information: string[];
  recommended_actions: Array<{
    action: string;
    priority: 'IMMEDIATE' | 'HIGH' | 'MODERATE';
    reason: string;
  }>;
  actions_to_avoid: string[];
  uncertainties: string[];
  disclaimer: string;
}

export interface BackendIncident {
  id: string;
  title: string;
  category: IncidentCategory;
  description: string;
  language: 'EN' | 'HI';
  location: string;
  urgency: UrgencyLevel;
  status: IncidentStatus;
  evidence: BackendEvidence[];
  actionPlan?: Array<{
    id: string;
    label: string;
    section: 'IMMEDIATE' | 'NEXT_STEPS' | 'AVOID';
    tag: 'IMMEDIATE' | 'SAFETY' | 'HIGH' | 'COORDINATION' | 'AVOID';
    completed: boolean;
  }>;
  analysis: BackendGeminiAnalysis | null;
  analysisStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  analysisTimestamp: string | null;
  modelIdentifier: string | null;
  validationStatus: 'VALID' | 'INVALID' | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIncidentInput {
  category: IncidentCategory;
  description: string;
  language: 'EN' | 'HI';
  location: string;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  urgency?: UrgencyLevel;
  title?: string;
}

export const incidentService = {
  async list(): Promise<BackendIncident[]> {
    const res = await apiFetch<{ incidents: BackendIncident[] }>('/api/incidents');
    return res.incidents ?? [];
  },

  async getById(id: string): Promise<BackendIncident> {
    const res = await apiFetch<{ incident: BackendIncident }>(`/api/incidents/${id}`);
    return res.incident;
  },

  async create(input: CreateIncidentInput): Promise<BackendIncident> {
    const res = await apiFetch<{ incident: BackendIncident }>('/api/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    return res.incident;
  },

  async update(
    id: string,
    patch: Partial<
      CreateIncidentInput & {
        status: IncidentStatus;
        actionPlan: Array<{
          id: string;
          label: string;
          section: 'IMMEDIATE' | 'NEXT_STEPS' | 'AVOID';
          tag: 'IMMEDIATE' | 'SAFETY' | 'HIGH' | 'COORDINATION' | 'AVOID';
          completed: boolean;
        }>;
      }
    >
  ): Promise<BackendIncident> {
    const res = await apiFetch<{ incident: BackendIncident }>(`/api/incidents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    return res.incident;
  },

  async remove(id: string): Promise<void> {
    await apiFetch<void>(`/api/incidents/${id}`, { method: 'DELETE' });
  },

  async analyze(id: string): Promise<BackendIncident> {
    const res = await apiFetch<{ incident: BackendIncident }>(
      `/api/incidents/${id}/analyze`,
      { method: 'POST' }
    );
    return res.incident;
  },
};

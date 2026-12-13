import { apiFetch } from './apiClient';
import type { BackendEvidence } from './incidentService';

export const evidenceService = {
  async upload(incidentId: string, file: File): Promise<BackendEvidence> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiFetch<{ evidence: BackendEvidence }>(
      `/api/incidents/${incidentId}/evidence`,
      {
        method: 'POST',
        body: formData,
      }
    );
    return res.evidence;
  },
};

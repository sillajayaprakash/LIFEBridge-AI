import { apiFetch, API_BASE_URL } from './apiClient';

export interface AnalyticsSummary {
  totalIncidents: number;
  byUrgency: { CRITICAL: number; MODERATE: number; LOW: number };
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
  trends: Array<{ date: string; count: number }>;
  resolvedCount: number;
  unresolvedCount: number;
  resolutionRate: number;
  resourceAssociations: number;
}

export const reportService = {
  async getAnalytics(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AnalyticsSummary> {
    const qs = new URLSearchParams();
    if (params?.startDate) qs.set('startDate', params.startDate);
    if (params?.endDate) qs.set('endDate', params.endDate);
    const query = qs.toString();
    return apiFetch<AnalyticsSummary>(
      `/api/reports/analytics${query ? `?${query}` : ''}`
    );
  },

  async exportJson(incidentId: string): Promise<unknown> {
    return apiFetch<unknown>(`/api/reports/${incidentId}/export?format=json`);
  },

  getPdfExportUrl(incidentId: string): string {
    return `${API_BASE_URL}/api/reports/${incidentId}/export?format=pdf`;
  },
};

export type UrgencyLevel = 'CRITICAL' | 'MODERATE' | 'LOW';

export type IncidentStatus =
  | 'Active Response'
  | 'Dispatched'
  | 'Pending Review'
  | 'Verified Closed'
  | 'Resolved';

export type IncidentCategory =
  | 'Flood Emergency'
  | 'Fire & Electrical'
  | 'Road & Structural'
  | 'Medical & Evacuation';

export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface GeminiStructuredAnalysis {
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

export interface EvidenceRecord {
  id: string;
  incidentId: string;
  type: 'image' | 'audio';
  originalName: string;
  storedFilename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface IncidentRecord {
  id: string;
  title: string;
  category: IncidentCategory;
  description: string;
  language: 'EN' | 'HI';
  location: string;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  urgency: UrgencyLevel;
  status: IncidentStatus;
  evidence: EvidenceRecord[];
  linkedResourceIds?: string[];
  actionPlan?: Array<{
    id: string;
    label: string;
    section: 'IMMEDIATE' | 'NEXT_STEPS' | 'AVOID';
    tag: 'IMMEDIATE' | 'SAFETY' | 'HIGH' | 'COORDINATION' | 'AVOID';
    completed: boolean;
  }>;
  analysis: GeminiStructuredAnalysis | null;
  analysisStatus: AnalysisStatus;
  analysisTimestamp: string | null;
  modelIdentifier: string | null;
  validationStatus: 'VALID' | 'INVALID' | null;
  createdAt: string;
  updatedAt: string;
}

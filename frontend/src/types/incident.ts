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

export interface IncidentLocation {
  description: string;
  landmark?: string;
  coordinates: {
    lat: number;
    lng: number;
  } | null;
}

export interface AffectedPeopleEstimate {
  estimate: string | null;
  basis: string;
}

export interface GeminiAnalysis {
  category: IncidentCategory;
  urgency: UrgencyLevel;
  riskScore: number;
  confidence: number;
  summary: string;
  explanation: string;
  visualExtractionSummary?: string;
  location: IncidentLocation;
  hazards: string[];
  affected_people: AffectedPeopleEstimate;
  missing_information: string[];
  immediate_actions: string[];
  next_steps: string[];
  actions_to_avoid: string[];
  uncertainties: string[];
  requires_human_review: boolean;
}

export interface ActionItem {
  id: string;
  label: string;
  section: 'IMMEDIATE' | 'NEXT_STEPS' | 'AVOID';
  tag: 'IMMEDIATE' | 'SAFETY' | 'HIGH' | 'COORDINATION' | 'AVOID';
  completed: boolean;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  highlight?: boolean;
}

export interface EvidenceFile {
  id: string;
  type: 'image' | 'audio';
  name: string;
  sizeLabel: string;
  url: string;
  durationSeconds?: number;
  transcriptNote?: string;
}

export interface Incident {
  id: string;
  title: string;
  category: IncidentCategory;
  location: string;
  urgency: UrgencyLevel;
  status: IncidentStatus;
  reportedTime: string;
  reportedDate: string;
  language: 'EN' | 'HI';
  originalReport: string;
  assignedTo?: string;
  isUnverified?: boolean;
  evidence: EvidenceFile[];
  analysis: GeminiAnalysis;
  actionPlan: ActionItem[];
  timeline: TimelineEvent[];
  linkedResourceIds: string[];
}

export type ResourceCategory =
  | 'Hospitals'
  | 'Emergency Services'
  | 'Shelters'
  | 'NGOs'
  | 'Relief Centers';

export interface EmergencyResource {
  id: string;
  name: string;
  category: ResourceCategory;
  address: string;
  distanceKm: number | null;
  verified: boolean;
  sourceUrl: string | null;
  sourceDomain: string | null;
  lastVerified: string | null;
  coordinates: {
    x: number; // percentage for map panel
    y: number;
  };
}

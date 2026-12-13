import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_INCIDENTS, DEMO_RESOURCES } from '../data/demoData';
import { incidentService } from '../services/incidentService';
import type { BackendIncident } from '../services/incidentService';
import type { EmergencyResource, Incident } from '../types/incident';
import { useAuth } from './AuthContext';

function mapBackendToIncident(b: BackendIncident): Incident {
  const created = new Date(b.createdAt);
  return {
    id: b.id,
    title: b.title,
    category: b.category,
    location: b.location,
    urgency: b.urgency,
    status: b.status,
    reportedTime: created.toISOString().slice(11, 16) + ' UTC',
    reportedDate: created.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    language: b.language,
    originalReport: b.description,
    isUnverified: true,
    evidence: b.evidence.map((ev) => ({
      id: ev.id,
      type: ev.type,
      name: ev.originalName,
      sizeLabel: `${(ev.sizeBytes / (1024 * 1024)).toFixed(2)} MB`,
      url: '',
    })),
    analysis: b.analysis
      ? {
          category: b.category,
          urgency: b.analysis.urgency,
          riskScore:
            b.analysis.urgency === 'CRITICAL'
              ? 9.2
              : b.analysis.urgency === 'MODERATE'
              ? 5.8
              : 2.5,
          confidence: b.analysis.confidence,
          summary: b.analysis.summary,
          explanation:
            b.analysis.evidence_summary.observations.join(' ') || b.analysis.summary,
          visualExtractionSummary: b.analysis.evidence_summary.images_analyzed
            ? b.analysis.evidence_summary.observations[0]
            : undefined,
          location: {
            description: b.analysis.location.reported_location || b.location,
            coordinates: b.analysis.location.coordinates,
          },
          hazards: b.analysis.hazards.map((h) => h.name),
          affected_people: {
            estimate:
              b.analysis.affected_people.estimated_count !== null
                ? `~${b.analysis.affected_people.estimated_count} People`
                : b.analysis.affected_people.reported_count !== null
                ? `${b.analysis.affected_people.reported_count} People`
                : null,
            basis:
              b.analysis.affected_people.vulnerable_groups.length > 0
                ? `Includes ${b.analysis.affected_people.vulnerable_groups.join(', ')}`
                : 'Not established from evidence',
          },
          missing_information: b.analysis.missing_information,
          immediate_actions: b.analysis.recommended_actions.map((a) => a.action),
          next_steps: [],
          actions_to_avoid: b.analysis.actions_to_avoid,
          uncertainties: b.analysis.uncertainties,
          requires_human_review: true,
        }
      : {
          category: b.category,
          urgency: b.urgency,
          riskScore: b.urgency === 'CRITICAL' ? 9.0 : b.urgency === 'MODERATE' ? 5.5 : 2.5,
          confidence: 0,
          summary: 'Pending Gemini AI multimodal analysis.',
          explanation: 'Incident saved to backend. Run Gemini AI analysis to populate.',
          location: { description: b.location, coordinates: null },
          hazards: [],
          affected_people: { estimate: null, basis: 'Not established' },
          missing_information: [],
          immediate_actions: ['Await coordinator review.'],
          next_steps: [],
          actions_to_avoid: ['Do not enter hazardous zones without training.'],
          uncertainties: ['AI analysis not yet run.'],
          requires_human_review: true,
        },
    actionPlan:
      Array.isArray(b.actionPlan) && b.actionPlan.length > 0
        ? b.actionPlan
        : b.analysis?.recommended_actions?.length
        ? b.analysis.recommended_actions.map((a, idx) => ({
            id: `${b.id}-act-${idx + 1}`,
            label: a.action,
            section: 'IMMEDIATE' as const,
            tag: (a.priority === 'IMMEDIATE' ? 'IMMEDIATE' : 'HIGH') as
              | 'IMMEDIATE'
              | 'HIGH',
            completed: false,
          }))
        : [
            {
              id: `${b.id}-act-1`,
              label: 'Await coordinator review.',
              section: 'IMMEDIATE' as const,
              tag: 'IMMEDIATE' as const,
              completed: false,
            },
          ],
    timeline: [
      {
        id: `${b.id}-tl-1`,
        timestamp: created.toISOString().slice(11, 16) + ' UTC',
        title: 'Incident Report Saved',
        description: `Submitted via API (${b.evidence.length} evidence file(s)).`,
      },
    ],
    linkedResourceIds: [],
  };
}

interface IncidentContextValue {
  incidents: Incident[];
  apiIncidents: Incident[];
  incidentsLoading: boolean;
  resources: EmergencyResource[];
  activeIncidentId: string;
  setActiveIncidentId: (id: string) => void;
  activeIncident: Incident;
  language: 'EN' | 'HI';
  setLanguage: (lang: 'EN' | 'HI') => void;
  toggleActionItem: (incidentId: string, actionId: string) => void;
  addIncident: (incident: Incident) => void;
  refreshIncidents: () => Promise<void>;
}

const IncidentContext = createContext<IncidentContextValue | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [apiIncidents, setApiIncidents] = useState<Incident[]>([]);
  const [incidentsLoading, setIncidentsLoading] = useState<boolean>(true);
  const [demoIncidents, setDemoIncidents] = useState<Incident[]>(DEMO_INCIDENTS);
  const [resources] = useState<EmergencyResource[]>(DEMO_RESOURCES);
  const [activeIncidentId, setActiveIncidentId] = useState<string>(DEMO_INCIDENTS[0].id);
  const [language, setLanguageState] = useState<'EN' | 'HI'>(() => {
    const saved = localStorage.getItem('lifebridge_lang');
    return saved === 'HI' ? 'HI' : 'EN';
  });

  const setLanguage = (lang: 'EN' | 'HI') => {
    setLanguageState(lang);
    localStorage.setItem('lifebridge_lang', lang);
  };

  const incidents = [...apiIncidents, ...demoIncidents];

  const refreshIncidents = async () => {
    setIncidentsLoading(true);
    try {
      const list = await incidentService.list();
      setApiIncidents(list.map(mapBackendToIncident));
    } catch {
      // Backend may be offline during static preview; demo data remains available.
    } finally {
      setIncidentsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      void refreshIncidents();
    }
  }, [authLoading, user]);

  const activeIncident =
    incidents.find((inc) => inc.id === activeIncidentId) || incidents[0];

  const toggleActionItem = (incidentId: string, actionId: string) => {
    const target = incidents.find((inc) => inc.id === incidentId);
    if (!target) return;

    const updatedPlan = target.actionPlan.map((item) =>
      item.id === actionId ? { ...item, completed: !item.completed } : item
    );

    const applyPlan = (list: Incident[]) =>
      list.map((inc) =>
        inc.id === incidentId ? { ...inc, actionPlan: updatedPlan } : inc
      );

    const isApiIncident = apiIncidents.some((i) => i.id === incidentId);
    if (isApiIncident) {
      setApiIncidents(applyPlan);
      void incidentService
        .update(incidentId, { actionPlan: updatedPlan })
        .catch(() => {
          void refreshIncidents();
        });
    } else {
      setDemoIncidents(applyPlan);
    }
  };

  const addIncident = (incident: Incident) => {
    setApiIncidents((prev) => [incident, ...prev]);
    setActiveIncidentId(incident.id);
  };

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        apiIncidents,
        incidentsLoading,
        resources,
        activeIncidentId,
        setActiveIncidentId,
        activeIncident,
        language,
        setLanguage,
        toggleActionItem,
        addIncident,
        refreshIncidents,
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const ctx = useContext(IncidentContext);
  if (!ctx) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return ctx;
};

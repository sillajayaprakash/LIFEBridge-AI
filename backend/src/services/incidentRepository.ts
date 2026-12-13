import crypto from 'crypto';
import { isFirebaseConfigured } from '../config/firebase.js';
import { FirestoreIncidentRepository } from './firestoreIncidentRepository.js';
import { EvidenceRecord, IncidentRecord } from '../types/incident.js';

class InMemoryIncidentRepository {
  private incidents: Map<string, IncidentRecord> = new Map();

  async create(
    data: Omit<
      IncidentRecord,
      | 'id'
      | 'evidence'
      | 'analysis'
      | 'analysisStatus'
      | 'analysisTimestamp'
      | 'modelIdentifier'
      | 'validationStatus'
      | 'createdAt'
      | 'updatedAt'
    > & { createdBy?: string }
  ): Promise<IncidentRecord> {
    const now = new Date().toISOString();
    const shortNum = Math.floor(1000 + Math.random() * 9000);
    const id = `INC-2026-${shortNum}`;
    const record: IncidentRecord = {
      ...data,
      id,
      evidence: [],
      analysis: null,
      analysisStatus: 'PENDING',
      analysisTimestamp: null,
      modelIdentifier: null,
      validationStatus: null,
      createdAt: now,
      updatedAt: now,
    };
    this.incidents.set(id, record);
    return record;
  }

  async findAll(filters?: {
    category?: string;
    urgency?: string;
    status?: string;
  }): Promise<IncidentRecord[]> {
    return Array.from(this.incidents.values())
      .filter((inc) => {
        if (filters?.category && inc.category !== filters.category) return false;
        if (filters?.urgency && inc.urgency !== filters.urgency) return false;
        if (filters?.status && inc.status !== filters.status) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async findById(id: string): Promise<IncidentRecord | undefined> {
    return this.incidents.get(id);
  }

  async update(
    id: string,
    patch: Partial<IncidentRecord>
  ): Promise<IncidentRecord | undefined> {
    const existing = this.incidents.get(id);
    if (!existing) return undefined;
    const updated: IncidentRecord = {
      ...existing,
      ...patch,
      id: existing.id,
      updatedAt: new Date().toISOString(),
    };
    this.incidents.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.incidents.delete(id);
  }

  async addEvidence(
    incidentId: string,
    evidence: Omit<EvidenceRecord, 'id' | 'incidentId' | 'uploadedAt'>
  ): Promise<EvidenceRecord | undefined> {
    const existing = this.incidents.get(incidentId);
    if (!existing) return undefined;

    const record: EvidenceRecord = {
      ...evidence,
      id: `ev-${crypto.randomUUID().slice(0, 8)}`,
      incidentId,
      uploadedAt: new Date().toISOString(),
    };
    existing.evidence.push(record);
    existing.updatedAt = new Date().toISOString();
    this.incidents.set(incidentId, existing);
    return record;
  }
}

const firestoreRepo = new FirestoreIncidentRepository();
const memoryRepo = new InMemoryIncidentRepository();

function getRepo() {
  if (isFirebaseConfigured()) {
    return firestoreRepo;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Firestore must be configured in production.');
  }
  return memoryRepo;
}

export const incidentRepository = {
  create: (
    data: Parameters<InMemoryIncidentRepository['create']>[0]
  ) => getRepo().create(data),
  findAll: (filters?: { category?: string; urgency?: string; status?: string }) =>
    getRepo().findAll(filters),
  findById: (id: string) => getRepo().findById(id),
  update: (id: string, patch: Partial<IncidentRecord>) =>
    getRepo().update(id, patch),
  delete: (id: string) => getRepo().delete(id),
  addEvidence: (
    incidentId: string,
    evidence: Omit<EvidenceRecord, 'id' | 'incidentId' | 'uploadedAt'>
  ) => getRepo().addEvidence(incidentId, evidence),
};

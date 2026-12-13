import {
  getFirestore,
  FieldValue,
  type DocumentSnapshot,
  type Query,
} from 'firebase-admin/firestore';
import crypto from 'crypto';
import { initFirebaseAdmin } from '../config/firebase.js';
import { EvidenceRecord, IncidentRecord } from '../types/incident.js';

export class FirestoreIncidentRepository {
  private getDb() {
    const app = initFirebaseAdmin();
    if (!app) {
      throw new Error('Firebase Admin is not initialized.');
    }
    return getFirestore(app);
  }

  private toIso(val: unknown): string {
    if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
      return (val as { toDate: () => Date }).toDate().toISOString();
    }
    if (typeof val === 'string') return val;
    return new Date().toISOString();
  }

  private mapDoc(doc: DocumentSnapshot): IncidentRecord {
    const data = doc.data()!;
    return {
      id: doc.id,
      title: data.title,
      category: data.category,
      description: data.description,
      language: data.language,
      location: data.location,
      urgency: data.urgency,
      status: data.status,
      evidence: data.evidence ?? [],
      actionPlan: data.actionPlan ?? undefined,
      analysis: data.analysis ?? null,
      analysisStatus: data.analysisStatus ?? 'PENDING',
      analysisTimestamp: data.analysisTimestamp ?? null,
      modelIdentifier: data.modelIdentifier ?? null,
      validationStatus: data.validationStatus ?? null,
      createdAt: this.toIso(data.createdAt),
      updatedAt: this.toIso(data.updatedAt),
    };
  }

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
    const db = this.getDb();
    const shortNum = Math.floor(1000 + Math.random() * 9000);
    const id = `INC-2026-${shortNum}`;
    const now = FieldValue.serverTimestamp();

    await db.collection('incidents').doc(id).set({
      ...data,
      incidentId: id,
      evidence: [],
      analysis: null,
      analysisStatus: 'PENDING',
      analysisTimestamp: null,
      modelIdentifier: null,
      validationStatus: null,
      createdBy: data.createdBy ?? null,
      createdAt: now,
      updatedAt: now,
    });

    const snap = await db.collection('incidents').doc(id).get();
    return this.mapDoc(snap);
  }

  async findAll(filters?: {
    category?: string;
    urgency?: string;
    status?: string;
  }): Promise<IncidentRecord[]> {
    const db = this.getDb();
    let query: Query = db.collection('incidents');

    if (filters?.category) query = query.where('category', '==', filters.category);
    if (filters?.urgency) query = query.where('urgency', '==', filters.urgency);
    if (filters?.status) query = query.where('status', '==', filters.status);

    const snap = await query.orderBy('createdAt', 'desc').get();
    return snap.docs.map((d) => this.mapDoc(d));
  }

  async findById(id: string): Promise<IncidentRecord | undefined> {
    const db = this.getDb();
    const snap = await db.collection('incidents').doc(id).get();
    if (!snap.exists) return undefined;
    return this.mapDoc(snap);
  }

  async update(
    id: string,
    patch: Partial<IncidentRecord>
  ): Promise<IncidentRecord | undefined> {
    const db = this.getDb();
    const ref = db.collection('incidents').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return undefined;

    await ref.update({
      ...patch,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const updated = await ref.get();
    return this.mapDoc(updated);
  }

  async delete(id: string): Promise<boolean> {
    const db = this.getDb();
    const ref = db.collection('incidents').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return false;
    await ref.delete();
    return true;
  }

  async addEvidence(
    incidentId: string,
    evidence: Omit<EvidenceRecord, 'id' | 'incidentId' | 'uploadedAt'>
  ): Promise<EvidenceRecord | undefined> {
    const db = this.getDb();
    const ref = db.collection('incidents').doc(incidentId);
    const snap = await ref.get();
    if (!snap.exists) return undefined;

    const record: EvidenceRecord = {
      ...evidence,
      id: `ev-${crypto.randomUUID().slice(0, 8)}`,
      incidentId,
      uploadedAt: new Date().toISOString(),
    };

    await ref.update({
      evidence: FieldValue.arrayUnion(record),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return record;
  }
}

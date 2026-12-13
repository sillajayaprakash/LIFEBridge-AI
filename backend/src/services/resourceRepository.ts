import crypto from 'crypto';
import {
  getFirestore,
  FieldValue,
  type DocumentSnapshot,
  type Query,
} from 'firebase-admin/firestore';
import { initFirebaseAdmin, isFirebaseConfigured } from '../config/firebase.js';
import { ResourceRecord } from '../types/resource.js';

export interface ResourceFilters {
  category?: string;
  verificationStatus?: string;
  availabilityStatus?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

class InMemoryResourceRepository {
  private resources: Map<string, ResourceRecord> = new Map();

  async create(
    data: Omit<ResourceRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ResourceRecord> {
    const now = new Date().toISOString();
    const id = `res-${crypto.randomUUID().slice(0, 8)}`;
    const record: ResourceRecord = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.resources.set(id, record);
    return record;
  }

  async findAll(filters?: ResourceFilters): Promise<{
    items: ResourceRecord[];
    total: number;
  }> {
    let list = Array.from(this.resources.values());
    if (filters?.category) {
      list = list.filter((r) => r.category === filters.category);
    }
    if (filters?.verificationStatus) {
      list = list.filter((r) => r.verificationStatus === filters.verificationStatus);
    }
    if (filters?.availabilityStatus) {
      list = list.filter((r) => r.availabilityStatus === filters.availabilityStatus);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)
      );
    }
    list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const total = list.length;
    const offset = filters?.offset ?? 0;
    const limit = filters?.limit ?? 50;
    return { items: list.slice(offset, offset + limit), total };
  }

  async findById(id: string): Promise<ResourceRecord | undefined> {
    return this.resources.get(id);
  }

  async update(
    id: string,
    patch: Partial<ResourceRecord>
  ): Promise<ResourceRecord | undefined> {
    const existing = this.resources.get(id);
    if (!existing) return undefined;
    const updated: ResourceRecord = {
      ...existing,
      ...patch,
      id: existing.id,
      updatedAt: new Date().toISOString(),
    };
    this.resources.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.resources.delete(id);
  }
}

class FirestoreResourceRepository {
  private getDb() {
    const app = initFirebaseAdmin();
    if (!app) throw new Error('Firebase Admin is not initialized.');
    return getFirestore(app);
  }

  private toIso(val: unknown): string {
    if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
      return (val as { toDate: () => Date }).toDate().toISOString();
    }
    if (typeof val === 'string') return val;
    return new Date().toISOString();
  }

  private mapDoc(doc: DocumentSnapshot): ResourceRecord {
    const d = doc.data()!;
    return {
      id: doc.id,
      name: d.name,
      category: d.category,
      description: d.description ?? '',
      address: d.address,
      latitude: d.latitude ?? null,
      longitude: d.longitude ?? null,
      phone: d.phone ?? null,
      officialWebsite: d.officialWebsite ?? null,
      sourceUrl: d.sourceUrl ?? null,
      verificationStatus: d.verificationStatus ?? 'PENDING_VERIFICATION',
      lastVerifiedAt: d.lastVerifiedAt ?? null,
      availabilityStatus: d.availabilityStatus ?? 'UNCONFIRMED',
      notes: d.notes ?? null,
      createdAt: this.toIso(d.createdAt),
      updatedAt: this.toIso(d.updatedAt),
    };
  }

  async create(
    data: Omit<ResourceRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ResourceRecord> {
    const db = this.getDb();
    const id = `res-${crypto.randomUUID().slice(0, 8)}`;
    const now = FieldValue.serverTimestamp();
    await db.collection('resources').doc(id).set({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    });
    const snap = await db.collection('resources').doc(id).get();
    return this.mapDoc(snap);
  }

  async findAll(filters?: ResourceFilters): Promise<{
    items: ResourceRecord[];
    total: number;
  }> {
    const db = this.getDb();
    let query: Query = db.collection('resources');
    if (filters?.category) query = query.where('category', '==', filters.category);
    if (filters?.verificationStatus) {
      query = query.where('verificationStatus', '==', filters.verificationStatus);
    }
    if (filters?.availabilityStatus) {
      query = query.where('availabilityStatus', '==', filters.availabilityStatus);
    }

    const snap = await query.orderBy('createdAt', 'desc').get();
    let list = snap.docs.map((d) => this.mapDoc(d));
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)
      );
    }
    const total = list.length;
    const offset = filters?.offset ?? 0;
    const limit = filters?.limit ?? 50;
    return { items: list.slice(offset, offset + limit), total };
  }

  async findById(id: string): Promise<ResourceRecord | undefined> {
    const db = this.getDb();
    const snap = await db.collection('resources').doc(id).get();
    if (!snap.exists) return undefined;
    return this.mapDoc(snap);
  }

  async update(
    id: string,
    patch: Partial<ResourceRecord>
  ): Promise<ResourceRecord | undefined> {
    const db = this.getDb();
    const ref = db.collection('resources').doc(id);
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
    const ref = db.collection('resources').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return false;
    await ref.delete();
    return true;
  }
}

const firestoreRepo = new FirestoreResourceRepository();
const memoryRepo = new InMemoryResourceRepository();

function getRepo() {
  if (isFirebaseConfigured()) return firestoreRepo;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Firestore must be configured in production.');
  }
  return memoryRepo;
}

export const resourceRepository = {
  create: (data: Omit<ResourceRecord, 'id' | 'createdAt' | 'updatedAt'>) =>
    getRepo().create(data),
  findAll: (filters?: ResourceFilters) => getRepo().findAll(filters),
  findById: (id: string) => getRepo().findById(id),
  update: (id: string, patch: Partial<ResourceRecord>) =>
    getRepo().update(id, patch),
  delete: (id: string) => getRepo().delete(id),
};

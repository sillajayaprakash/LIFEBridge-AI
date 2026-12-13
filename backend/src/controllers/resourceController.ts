import { Request, Response } from 'express';
import { resourceRepository } from '../services/resourceRepository.js';
import {
  createResourceSchema,
  updateResourceSchema,
  verifyResourceSchema,
} from '../utils/resourceValidation.js';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

export const listResources = async (req: Request, res: Response) => {
  const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 50;
  const offset = req.query.offset ? Math.max(Number(req.query.offset), 0) : 0;

  const result = await resourceRepository.findAll({
    category: typeof req.query.category === 'string' ? req.query.category : undefined,
    verificationStatus:
      typeof req.query.verificationStatus === 'string'
        ? req.query.verificationStatus
        : undefined,
    availabilityStatus:
      typeof req.query.availabilityStatus === 'string'
        ? req.query.availabilityStatus
        : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    limit,
    offset,
  });

  res.json({
    resources: result.items,
    total: result.total,
    limit,
    offset,
  });
};

export const getNearbyResources = async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const hasCoords =
    req.query.lat !== undefined &&
    req.query.lng !== undefined &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  const { items } = await resourceRepository.findAll({ limit: 100 });
  const enriched = items.map((r) => ({
    ...r,
    distanceKm:
      hasCoords && r.latitude !== null && r.longitude !== null
        ? haversineKm(lat, lng, r.latitude, r.longitude)
        : null,
  }));

  if (hasCoords) {
    enriched.sort((a, b) => {
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });
  }

  res.json({ resources: enriched, coordinatesProvided: hasCoords });
};

export const getResourceById = async (req: Request, res: Response) => {
  const resource = await resourceRepository.findById(String(req.params.id));
  if (!resource) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }
  res.json({ resource });
};

export const createResource = async (req: Request, res: Response) => {
  const parsed = createResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const d = parsed.data;
  const created = await resourceRepository.create({
    name: d.name,
    category: d.category,
    description: d.description,
    address: d.address,
    latitude: d.latitude ?? null,
    longitude: d.longitude ?? null,
    phone: d.phone ?? null,
    officialWebsite: d.officialWebsite ?? null,
    sourceUrl: d.sourceUrl ?? null,
    verificationStatus: 'PENDING_VERIFICATION',
    lastVerifiedAt: null,
    availabilityStatus: d.availabilityStatus,
    notes: d.notes ?? null,
  });

  res.status(201).json({ resource: created });
};

export const updateResource = async (req: Request, res: Response) => {
  const parsed = updateResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const updated = await resourceRepository.update(
    String(req.params.id),
    parsed.data
  );
  if (!updated) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }
  res.json({ resource: updated });
};

export const deleteResource = async (req: Request, res: Response) => {
  const deleted = await resourceRepository.delete(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }
  res.status(204).send();
};

export const verifyResource = async (req: Request, res: Response) => {
  const parsed = verifyResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Verification validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const updated = await resourceRepository.update(String(req.params.id), {
    verificationStatus: parsed.data.verificationStatus,
    sourceUrl: parsed.data.sourceUrl ?? null,
    notes: parsed.data.notes ?? null,
    lastVerifiedAt: new Date().toISOString(),
  });

  if (!updated) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }
  res.json({ resource: updated });
};

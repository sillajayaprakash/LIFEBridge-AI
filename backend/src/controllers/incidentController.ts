import { Request, Response } from 'express';
import { incidentRepository } from '../services/incidentRepository.js';
import { createIncidentSchema, updateIncidentSchema } from '../utils/validation.js';
import {
  analyzeIncidentWithGemini,
  GeminiServiceError,
} from '../services/geminiService.js';
import { uploadEvidenceToStorage } from '../services/storageService.js';
import { resourceRepository } from '../services/resourceRepository.js';
import { associateResourceSchema } from '../utils/resourceValidation.js';

export const createIncident = async (req: Request, res: Response) => {
  const parsed = createIncidentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { category, description, language, location, landmark, latitude, longitude, urgency, title } = parsed.data;
  const derivedTitle =
    title || description.slice(0, 60) + (description.length > 60 ? '...' : '');

  const created = await incidentRepository.create({
    title: derivedTitle,
    category,
    description,
    language,
    location,
    landmark: landmark ?? null,
    latitude: latitude ?? null,
    longitude: longitude ?? null,
    urgency: urgency ?? 'MODERATE',
    status: 'Pending Review',
    createdBy: req.user?.uid,
  });

  res.status(201).json({ incident: created });
};

export const listIncidents = async (req: Request, res: Response) => {
  const filters = {
    category: typeof req.query.category === 'string' ? req.query.category : undefined,
    urgency: typeof req.query.urgency === 'string' ? req.query.urgency : undefined,
    status: typeof req.query.status === 'string' ? req.query.status : undefined,
  };
  const incidents = await incidentRepository.findAll(filters);
  res.json({ incidents });
};

export const getIncidentById = async (req: Request, res: Response) => {
  const incident = await incidentRepository.findById(String(req.params.id));
  if (!incident) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }
  res.json({ incident });
};

export const updateIncident = async (req: Request, res: Response) => {
  const parsed = updateIncidentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const updated = await incidentRepository.update(String(req.params.id), parsed.data);
  if (!updated) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }
  res.json({ incident: updated });
};

export const deleteIncident = async (req: Request, res: Response) => {
  const deleted = await incidentRepository.delete(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }
  res.status(204).send();
};

export const attachEvidence = async (req: Request, res: Response) => {
  const incidentId = String(req.params.id);
  const existing = await incidentRepository.findById(incidentId);
  if (!existing) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }

  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No evidence file provided' });
    return;
  }

  const storedPath = await uploadEvidenceToStorage(
    incidentId,
    file.path,
    file.filename,
    file.mimetype
  );

  const isAudio = file.mimetype.startsWith('audio/');
  const evidence = await incidentRepository.addEvidence(incidentId, {
    type: isAudio ? 'audio' : 'image',
    originalName: file.originalname,
    storedFilename: storedPath,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  });

  res.status(201).json({ evidence });
};

export const analyzeIncident = async (req: Request, res: Response) => {
  const incidentId = String(req.params.id);
  const existing = await incidentRepository.findById(incidentId);
  if (!existing) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }

  if (existing.analysisStatus === 'PROCESSING') {
    res.status(409).json({
      error: 'Analysis is already in progress for this incident.',
    });
    return;
  }

  await incidentRepository.update(incidentId, { analysisStatus: 'PROCESSING' });

  try {
    const { analysis, modelIdentifier, limitations } =
      await analyzeIncidentWithGemini(existing);

    const updated = await incidentRepository.update(incidentId, {
      analysis,
      urgency: analysis.urgency,
      analysisStatus: 'COMPLETED',
      analysisTimestamp: new Date().toISOString(),
      modelIdentifier,
      validationStatus: 'VALID',
    });

    res.json({
      incident: updated,
      analysis,
      limitations,
    });
  } catch (err) {
    await incidentRepository.update(incidentId, {
      analysisStatus: 'FAILED',
      validationStatus: 'INVALID',
    });

    if (err instanceof GeminiServiceError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }

    res.status(500).json({ error: 'Unexpected error during incident analysis.' });
  }
};

export const getIncidentResources = async (req: Request, res: Response) => {
  const incident = await incidentRepository.findById(String(req.params.id));
  if (!incident) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }
  const ids = incident.linkedResourceIds ?? [];
  const resources = (
    await Promise.all(ids.map((id) => resourceRepository.findById(id)))
  ).filter((r): r is NonNullable<typeof r> => Boolean(r));

  res.json({ resources });
};

export const associateIncidentResource = async (req: Request, res: Response) => {
  const parsed = associateResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid resourceId' });
    return;
  }

  const incidentId = String(req.params.id);
  const incident = await incidentRepository.findById(incidentId);
  if (!incident) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }

  const resource = await resourceRepository.findById(parsed.data.resourceId);
  if (!resource) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }

  const current = incident.linkedResourceIds ?? [];
  if (!current.includes(resource.id)) {
    await incidentRepository.update(incidentId, {
      linkedResourceIds: [...current, resource.id],
    });
  }

  res.status(201).json({ resourceId: resource.id, incidentId });
};

export const removeIncidentResource = async (req: Request, res: Response) => {
  const incidentId = String(req.params.id);
  const resourceId = String(req.params.resourceId);
  const incident = await incidentRepository.findById(incidentId);
  if (!incident) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }

  const current = incident.linkedResourceIds ?? [];
  await incidentRepository.update(incidentId, {
    linkedResourceIds: current.filter((id) => id !== resourceId),
  });

  res.status(204).send();
};

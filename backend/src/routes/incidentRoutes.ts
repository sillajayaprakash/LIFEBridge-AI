import { Router } from 'express';
import {
  analyzeIncident,
  associateIncidentResource,
  attachEvidence,
  createIncident,
  deleteIncident,
  getIncidentById,
  getIncidentResources,
  listIncidents,
  removeIncidentResource,
  updateIncident,
} from '../controllers/incidentController.js';
import { uploadEvidence } from '../middleware/upload.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeLimiter, uploadLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth);

router.post('/', createIncident);
router.get('/', listIncidents);
router.get('/:id', getIncidentById);
router.patch('/:id', updateIncident);
router.delete('/:id', deleteIncident);
router.post('/:id/evidence', uploadLimiter, uploadEvidence.single('file'), attachEvidence);
router.post('/:id/analyze', analyzeLimiter, analyzeIncident);
router.get('/:id/resources', getIncidentResources);
router.post('/:id/resources', associateIncidentResource);
router.delete('/:id/resources/:resourceId', removeIncidentResource);

export default router;

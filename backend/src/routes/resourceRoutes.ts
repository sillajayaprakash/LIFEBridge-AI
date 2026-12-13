import { Router } from 'express';
import {
  createResource,
  deleteResource,
  getNearbyResources,
  getResourceById,
  listResources,
  updateResource,
  verifyResource,
} from '../controllers/resourceController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listResources);
router.get('/nearby', getNearbyResources);
router.get('/:id', getResourceById);
router.post('/', requireRole(['ADMIN', 'COORDINATOR']), createResource);
router.patch('/:id', requireRole(['ADMIN', 'COORDINATOR']), updateResource);
router.patch('/:id/verify', requireRole(['ADMIN']), verifyResource);
router.delete('/:id', requireRole(['ADMIN']), deleteResource);

export default router;

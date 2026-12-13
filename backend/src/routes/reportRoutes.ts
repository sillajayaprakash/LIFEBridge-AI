import { Router } from 'express';
import {
  exportIncidentReport,
  getAnalytics,
} from '../controllers/reportController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/analytics', getAnalytics);
router.get('/:id/export', exportIncidentReport);

export default router;

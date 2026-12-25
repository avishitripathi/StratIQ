import { Router } from 'express';
import {
  buildReportSnapshot,
  computeComparison,
  computeInsights,
  getCurrentUser,
  getHealth,
  getIndustries,
  validateCompetitor,
} from '../controllers/apiController.ts';
import { requireAuth } from '../middleware/auth.ts';

export const apiRouter = Router();

apiRouter.get('/health', getHealth);

// Protected API endpoints — require verified Firebase ID token
apiRouter.get('/auth/me', requireAuth, getCurrentUser);
apiRouter.get('/industries', requireAuth, getIndustries);
apiRouter.post('/competitors/validate', requireAuth, validateCompetitor);
apiRouter.post('/analytics/insights', requireAuth, computeInsights);
apiRouter.post('/analytics/compare', requireAuth, computeComparison);
apiRouter.post('/reports/build', requireAuth, buildReportSnapshot);

import { Router } from 'express';
import {
  getDashboardStats,
  getProfitAnalytics,
  getStockAnalytics
} from '../controllers/dashboardController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getDashboardStats);
router.get('/profit', getProfitAnalytics);
router.get('/stock', getStockAnalytics);

export default router;

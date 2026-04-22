import { Router } from 'express';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  deleteOrder
} from '../controllers/orderController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// All order routes require authentication
router.use(authenticate);

router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.post('/', requireAdmin, createOrder);
router.delete('/:id', requireAdmin, deleteOrder);

export default router;

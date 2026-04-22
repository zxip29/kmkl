import { Router } from 'express';
import {
  getAllStocks,
  getStockById,
  createStock,
  updateStock,
  deleteStock,
  getBrands
} from '../controllers/stockController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// Public routes (read-only)
router.get('/', getAllStocks);
router.get('/brands', getBrands);
router.get('/:id', getStockById);

// Protected routes (admin only)
router.post('/', authenticate, requireAdmin, upload.single('image'), createStock);
router.put('/:id', authenticate, requireAdmin, upload.single('image'), updateStock);
router.delete('/:id', authenticate, requireAdmin, deleteStock);

export default router;

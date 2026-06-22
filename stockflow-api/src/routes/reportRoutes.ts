import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleGuard } from '../middlewares/roleGuard';
import { getLowStock } from '../controllers/productController';

const router = Router();

router.use(authMiddleware, roleGuard(['ADMIN']));
router.get('/low-stock', getLowStock);

export default router;
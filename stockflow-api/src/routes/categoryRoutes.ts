import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleGuard } from '../middlewares/roleGuard';
import { createCategory, getCategories } from '../controllers/categoryController';

const router = Router();

router.use(authMiddleware);
router.get('/', getCategories);
router.post('/', roleGuard(['ADMIN']), createCategory);

export default router;
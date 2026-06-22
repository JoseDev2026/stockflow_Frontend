import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleGuard } from '../middlewares/roleGuard';
import { prisma } from '../config/prisma';
import { createProduct, getProducts, updateProduct, deleteProduct, getProductById } from '../controllers/productController';
const router = Router();
router.use(authMiddleware);
router.post('/', roleGuard(['ADMIN']), createProduct);
router.put('/:id', roleGuard(['ADMIN']), updateProduct);
router.delete('/:id', roleGuard(['ADMIN']), deleteProduct);
router.get('/:id', authMiddleware, getProductById);
router.get('/', getProducts);

export default router;
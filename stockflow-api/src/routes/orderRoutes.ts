import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { createOrder, getOrder, updateStatus } from '../controllers/orderController';

const router = Router();

router.use(authMiddleware);

router.post('/', createOrder);
router.get('/:id', getOrder);
router.patch('/:id/status', updateStatus);

export default router;
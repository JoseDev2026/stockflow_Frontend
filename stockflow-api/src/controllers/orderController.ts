import { Request, Response, NextFunction } from 'express';
import { orderService } from '../services/orderService';
import { AppError } from '../utils/AppError';
import { z } from 'zod';

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().positive()
  })).min(1, 'El pedido debe contener al menos un producto')
});

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'DISPATCHED', 'CANCELLED'])
});

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items } = createOrderSchema.parse(req.body);
    const order = await orderService.createOrder(req.user!.id, items);
    res.status(201).json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const getOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(String(req.params.id));
    if (isNaN(id)) throw new AppError('ID de pedido inválido', 400);
    
    const order = await orderService.getOrderById(id);
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};

export const updateStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(String(req.params.id));
    if (isNaN(id)) throw new AppError('ID de pedido inválido', 400);
    
    const { status } = updateStatusSchema.parse(req.body);
    const order = await orderService.updateStatus(id, status, req.user!.id);
    res.json({ success: true, data: order });
  } catch (error) { next(error); }
};
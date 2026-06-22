import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/productService';
import { AppError } from '../utils/AppError';
import { z } from 'zod';
import { prisma } from '../config/prisma';
const productSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  sku: z.string().min(1, 'SKU requerido'),
  stock: z.number().int().min(0, 'Stock debe ser >= 0'),
  minStock: z.number().int().min(0, 'Stock mínimo debe ser >= 0'),
  price: z.number().positive('Precio debe ser > 0'),
  categoryId: z.number().int().positive('Categoría requerida')
});

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = productSchema.parse(req.body);
    const product = await productService.create(data);
    res.status(201).json({ success: true, data: product });
  } catch (error) { next(error); }
};

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
    const products = await productService.getAll({ categoryId });
    res.json({ success: true, data: products });
  } catch (error) { next(error); }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id as string);
    if (isNaN(id)) throw new AppError('ID inválido', 400);
    
    const data = productSchema.partial().parse(req.body);
    const product = await productService.update(id, data);
    res.json({ success: true, data: product });
  } catch (error) { next(error); }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id as string);
    if (isNaN(id)) throw new AppError('ID inválido', 400);
    
    await productService.delete(id);
    res.json({ success: true, message: 'Producto eliminado correctamente' });
  } catch (error) { next(error); }
};

export const getLowStock = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await productService.getLowStock();
    res.json({ success: true, data: products });
  } catch (error) { next(error); }
};
export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id as string);
    if (isNaN(id)) throw new AppError('ID inválido', 400);
    
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true }
    });
    
    if (!product) throw new AppError('Producto no encontrado', 404);
    
    res.json({ success: true, data: product });
  } catch (error) { next(error); }
};
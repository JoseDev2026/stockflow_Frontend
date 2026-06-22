import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

const categorySchema = z.object({
  name: z.string().min(1, 'Nombre requerido')
});

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' }
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = categorySchema.parse(req.body);

    const existingCategory = await prisma.category.findUnique({ where: { name } });
    if (existingCategory) {
      throw new AppError('La categoría ya existe', 409);
    }

    const category = await prisma.category.create({
      data: { name }
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const productService = {
  async create(data: { name: string; sku: string; stock: number; minStock: number; price: number; categoryId: number }) {
    const exists = await prisma.product.findUnique({ where: { sku: data.sku } });
    if (exists) throw new AppError('El SKU ya está registrado', 409);

    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new AppError('Categoría no encontrada', 404);

    return prisma.product.create({ data });
  },

  async getAll(filters: { categoryId?: string }) {
    const where: any = {};
    if (filters.categoryId) where.categoryId = parseInt(filters.categoryId);

    return prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' }
    });
  },

  async update(id: number, data: Partial<{ name: string; stock: number; minStock: number; price: number; categoryId: number }>) {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) throw new AppError('Producto no encontrado', 404);

    if (data.categoryId) {
      const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
      if (!cat) throw new AppError('Categoría no encontrada', 404);
    }

    return prisma.product.update({ where: { id }, data });
  },

  async delete(id: number) {
  const product = await prisma.product.findUnique({
    where: { id }
  });

  if (!product) {
    throw new AppError('Producto no encontrado', 404);
  }

  const relatedOrders = await prisma.orderItem.count({
    where: {
      productId: id,
    },
  });

  if (relatedOrders > 0) {
    throw new AppError(
      'No se puede eliminar un producto que tiene pedidos asociados',
      409
    );
  }

  return prisma.product.delete({
    where: { id }
  });
},

  

  async getLowStock() {
    return prisma.product.findMany({
      where: { stock: { lte: prisma.product.fields.minStock } },
      include: { category: true }
    });
  }
};
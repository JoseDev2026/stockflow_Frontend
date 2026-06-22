import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const orderService = {
 
  async createOrder(operatorId: string, items: { productId: number; quantity: number }[]) {
    return prisma.$transaction(async (tx) => {
     
      const productIds = items.map(i => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });
      
      if (products.length !== productIds.length) {
        throw new AppError('Uno o más productos no existen', 404);
      }

      
      const productMap = new Map(products.map(p => [p.id, p]));
      for (const item of items) {
        const product = productMap.get(item.productId)!;
        if (product.stock < item.quantity) {
          throw new AppError(`Stock insuficiente para "${product.name}". Disponible: ${product.stock}`, 400);
        }
      }

    
      const order = await tx.order.create({
        data: { operatorId, status: 'PENDING' }
      });

    
      const orderItemsData = [];
      for (const item of items) {
        const product = productMap.get(item.productId)!;
        orderItemsData.push({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtOrder: product.price
        });
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
      }

      await tx.orderItem.createMany({ data: orderItemsData });

   
      return tx.order.findUnique({
        where: { id: order.id },
        include: { items: { include: { product: true } }, operator: { select: { id: true, name: true } } }
      });
    });
  },

  async getOrderById(orderId: number) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } }, operator: { select: { id: true, name: true } } }
    });
    if (!order) throw new AppError('Pedido no encontrado', 404);
    return order;
  },

  async updateStatus(orderId: number, newStatus: string, operatorId: string) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });
      if (!order) throw new AppError('Pedido no encontrado', 404);
      if (order.status === newStatus) throw new AppError('El pedido ya posee ese estado', 400);
      if (order.status === 'CANCELLED') throw new AppError('No se puede modificar un pedido cancelado', 400);

      if (newStatus === 'CANCELLED') {
        const items = await tx.orderItem.findMany({ where: { orderId } });
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }
          });
        }
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status: newStatus },
        include: { items: { include: { product: true } } }
      });
    });
  }
};
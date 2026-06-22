import type { Product } from './Product';

export type OrderStatus = 'PENDING' | 'DISPATCHED' | 'CANCELLED';

export interface OrderItem {
	orderId?: number;
	productId: number;
	quantity: number;
	priceAtOrder?: number;
	product?: Product;
}

export interface Order {
	id: number;
	operatorId: string;
	status: OrderStatus;
	createdAt?: string;
	items: OrderItem[];
	operator?: {
		id: string;
		name: string;
	};
}

export interface CreateOrderItemPayload {
	productId: number;
	quantity: number;
}

export interface CreateOrderPayload {
	items: CreateOrderItemPayload[];
}

export interface UpdateOrderStatusPayload {
	status: OrderStatus;
}

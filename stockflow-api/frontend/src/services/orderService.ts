import api from '../api/axios';
import type {
	CreateOrderPayload,
	Order,
	UpdateOrderStatusPayload,
} from '../types/Order';

type ApiResponse<T> = {
	success: boolean;
	data: T;
	message?: string;
};

export const orderService = {
	async create(payload: CreateOrderPayload): Promise<Order> {
		const response = await api.post<ApiResponse<Order>>('/orders', payload);
		return response.data.data;
	},

	async getById(id: number): Promise<Order> {
		const response = await api.get<ApiResponse<Order>>(`/orders/${id}`);
		return response.data.data;
	},

	async updateStatus(id: number, payload: UpdateOrderStatusPayload): Promise<Order> {
		const response = await api.patch<ApiResponse<Order>>(`/orders/${id}/status`, payload);
		return response.data.data;
	},
};

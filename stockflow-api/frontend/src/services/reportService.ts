import api from '../api/axios';
import type { Product } from '../types/Product';

type ApiResponse<T> = {
	success: boolean;
	data: T;
	message?: string;
};

export const reportService = {
	async getLowStock(): Promise<Product[]> {
		const response = await api.get<ApiResponse<Product[]>>('/reports/low-stock');
		return response.data.data;
	},
};

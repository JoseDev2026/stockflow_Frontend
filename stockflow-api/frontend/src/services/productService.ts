import api from '../api/axios';
import type { Product, ProductPayload, Category } from '../types/Product';

type ApiResponse<T> = {
	success: boolean;
	data: T;
	message?: string;
};

export const productService = {
	async getAll(): Promise<Product[]> {
		const response = await api.get<ApiResponse<Product[]>>('/products');
		return response.data.data;
	},

	async create(payload: ProductPayload): Promise<Product> {
		const response = await api.post<ApiResponse<Product>>('/products', payload);
		return response.data.data;
	},

	async update(id: number, payload: Partial<ProductPayload>): Promise<Product> {
		const response = await api.put<ApiResponse<Product>>(`/products/${id}`, payload);
		return response.data.data;
	},

	async remove(id: number): Promise<void> {
		await api.delete(`/products/${id}`);
	},

	async getCategories(): Promise<Category[]> {
		const response = await api.get<ApiResponse<Category[]>>('/categories');
		return response.data.data;
	},
	async createCategory(name: string): Promise<Category> {
	const response = await api.post<ApiResponse<Category>>('/categories', {
		name,
	});

	return response.data.data;
},
};

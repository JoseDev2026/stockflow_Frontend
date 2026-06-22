export interface Category {
	id: number;
	name: string;
}

export interface Product {
	id: number;
	name: string;
	sku: string;
	stock: number;
	minStock: number;
	price: number;
	categoryId: number;
	category?: Category;
	createdAt?: string;
	updatedAt?: string;
}

export interface ProductPayload {
	name: string;
	sku: string;
	stock: number;
	minStock: number;
	price: number;
	categoryId: number;
}

import api from '../api/axios';
import type { User } from '../types/User';

export interface LoginPayload {
	email: string;
	password: string;
}

export interface RegisterPayload {
	name: string;
	password: string;
	role?: 'ADMIN' | 'OPERATOR';
}

export interface AuthResponse {
	token: string;
	user: User;
}

export interface RegisterResponse extends AuthResponse {
	message: string;
	kind: 'success' | 'info';
}

export const authService = {
	async login(payload: LoginPayload): Promise<AuthResponse> {
		const response = await api.post('/auth/login', payload);
		return response.data;
	},

	async register(payload: RegisterPayload) {
		const response = await api.post<RegisterResponse>('/auth/register', payload);
		return response.data;
	},
};

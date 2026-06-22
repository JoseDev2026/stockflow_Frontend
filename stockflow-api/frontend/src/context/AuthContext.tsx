import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';
import type { User } from '../types/User';

type RegisterResponse = {
	token: string;
	user: User;
	message: string;
	kind: 'success' | 'info';
};

type AuthContextValue = {
	user: User | null;
	token: string | null;
	loading: boolean;
	isAuthenticated: boolean;
	login: (email: string, password: string) => Promise<void>;
	register: (name: string, password: string, role?: 'ADMIN' | 'OPERATOR') => Promise<RegisterResponse>;
	logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_STORAGE_KEY = 'stockflow-user';
const TOKEN_STORAGE_KEY = 'token';

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const storedUser = localStorage.getItem(USER_STORAGE_KEY);
		const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);

		if (storedUser && storedToken) {
			setUser(JSON.parse(storedUser) as User);
			setToken(storedToken);
		}

		setLoading(false);
	}, []);

	const persistSession = (nextToken: string, nextUser: User) => {
		localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
		localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
		setToken(nextToken);
		setUser(nextUser);
	};

	const login = async (email: string, password: string) => {
		const response = await authService.login({ email, password });
		persistSession(response.token, response.user);
	};

	const register = async (name: string, password: string, role?: 'ADMIN' | 'OPERATOR') => {
		const response = await authService.register({ name, password, role });
		persistSession(response.token, response.user);
		return response;
	};

	const logout = () => {
		localStorage.removeItem(TOKEN_STORAGE_KEY);
		localStorage.removeItem(USER_STORAGE_KEY);
		setUser(null);
		setToken(null);
	};

	const value = useMemo(
		() => ({
			user,
			token,
			loading,
			isAuthenticated: Boolean(user && token),
			login,
			register,
			logout,
		}),
		[user, token, loading],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error('useAuth must be used within AuthProvider');
	}

	return context;
}

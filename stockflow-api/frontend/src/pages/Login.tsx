import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MessageBanner from '../components/MessageBanner';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';

function generarEmail(nombre: string) {
	const normalizado = nombre
		.trim()
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '');

	if (!normalizado) {
		return '';
	}

	return `${normalizado}@test.com`;
}
export default function Login() {
	const { login, isAuthenticated } = useAuth();
	const navigate = useNavigate();
	const [nombreUsuario, setNombreUsuario] = useState('');

	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (isAuthenticated) {
			navigate('/dashboard', { replace: true });
		}
	}, [isAuthenticated, navigate]);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError('');
		setLoading(true);

		try {
			await login(generarEmail(nombreUsuario), password);
			navigate('/dashboard');
		} catch (err) {
			setError(
				getApiErrorMessage(
					err,
					'No se pudo iniciar sesión. Verifique su nombre de usuario y contraseña.'
				)
			);
		} finally {
			setLoading(false);
		}
	};

	return (
		<main className="auth-page">
			<section className="auth-card">
				<p className="auth-card__eyebrow">StockFlow</p>
				<h2>Sign in</h2>
				<p>Access inventory, orders, and reports from a single panel.</p>

				<form onSubmit={handleSubmit} className="auth-form">
					<label>
						Nombre de usuario
						<input
							type="text"
							value={nombreUsuario}
							onChange={(event) => setNombreUsuario(event.target.value)}
							placeholder="Ingrese su nombre de usuario"
							required
						/>
					</label>
					<div className="helper-text register-email-preview">
						Se iniciará sesión con:
						<strong> {generarEmail(nombreUsuario || 'usuario')}</strong>
					</div>
					<label>
						Password
						<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
					</label>

					{error ? <MessageBanner kind="error" title="Login failed">
						{error}
					</MessageBanner> : null}

					<button type="submit" disabled={loading}>
						{loading ? 'Signing in...' : 'Sign in'}
					</button>
				</form>

				<p className="auth-card__footer">
					Need an account? <Link to="/register">Register here</Link>
				</p>
			</section>
		</main>
	);
}

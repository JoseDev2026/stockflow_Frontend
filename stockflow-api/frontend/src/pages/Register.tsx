import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MessageBanner from '../components/MessageBanner';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';

function buildEmailFromName(name: string) {
	const normalized = name
		.trim()
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '');

	return normalized ? `${normalized}@test.com` : '';
}

export default function Register() {
	const { register, isAuthenticated } = useAuth();
	const navigate = useNavigate();
	const [name, setName] = useState('');
	const [password, setPassword] = useState('');
	const [role, setRole] = useState<'ADMIN' | 'OPERATOR'>('OPERATOR');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	const generatedEmail = useMemo(() => buildEmailFromName(name), [name]);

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
			if (name.trim().length < 3) {
				throw new Error(
					'El nombre debe tener al menos 3 caracteres'
				);
			}

			if (password.trim().length < 4) {
				throw new Error(
					'La contraseña debe tener al menos 4 caracteres'
				);
			}
			console.log({name,password,role});
			const response = await register(name, password, role);
			navigate('/dashboard', {
				replace: true,
				state: {
					flashMessage: response.message,
					flashKind: response.kind,
				},
			});
		} catch (err) {
			setError(getApiErrorMessage(err, 'We could not create the account. Please verify the form and try again.'));
		} finally {
			setLoading(false);
		}
	};

	return (
		<main className="auth-page">
			<section className="auth-card">
				<p className="auth-card__eyebrow">StockFlow</p>
				<h2>Create account</h2>

				<form onSubmit={handleSubmit} className="auth-form">
					<label>
						Name
						<input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
					</label>

					<div className="helper-text register-email-preview">
						Login email will be generated automatically as <strong>{generatedEmail || 'name@test.com'}</strong>
					</div>

					<label>
						Password
						<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
					</label>

					<label>
						Role
						<select value={role} onChange={(event) => setRole(event.target.value as 'ADMIN' | 'OPERATOR')}>
							<option value="OPERATOR">Operator</option>
							<option value="ADMIN">Admin</option>
						</select>
					</label>

					{error ? <MessageBanner kind="error" title="Registration failed">
						{error}
					</MessageBanner> : null}

					<button type="submit" disabled={loading}>
						{loading ? 'Creating...' : 'Create account'}
					</button>
				</form>

				<p className="auth-card__footer">
					Already have an account? <Link to="/login">Login</Link>
				</p>
			</section>
		</main>
	);
}

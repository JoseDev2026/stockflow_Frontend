import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MessageBanner from '../components/MessageBanner';

export default function Dashboard() {
	const { user } = useAuth();
	const isAdmin = user?.role === 'ADMIN';
	const location = useLocation();
	const [flashMessage, setFlashMessage] = useState('');
	const [flashKind, setFlashKind] = useState<'success' | 'info'>('success');

	useEffect(() => {
		const state = location.state as { flashMessage?: string; flashKind?: 'success' | 'info' } | null;

		if (state?.flashMessage) {
			setFlashMessage(state.flashMessage);
			setFlashKind(state.flashKind || 'success');
		}
	}, [location.state]);

	return (
		<section className="page-shell">
			{flashMessage ? (
				<MessageBanner kind={flashKind} title="Account ready">
					{flashMessage}
				</MessageBanner>
			) : null}

			<div className="hero-panel">
				<p className="hero-panel__eyebrow">Dashboard</p>
				<h2>Welcome back, {user?.name}</h2>
				<p>
					Use this panel to manage products, process orders, and inspect low stock before it becomes a problem.
				</p>
				<div className="dashboard-actions">
					<Link to="/products" className="secondary-button">
						Open products
					</Link>
					<Link to="/orders" className="secondary-button">
						Create order
					</Link>
					{isAdmin ? (
						<Link to="/reports" className="secondary-button">
							View reports
						</Link>
					) : null}
				</div>
			</div>

			<div className="stats-grid">
				<article>
					<span>Role</span>
					<strong>{user?.role}</strong>
				</article>
				<article>
					<span>Backend</span>
					<strong>localhost:3000</strong>
				</article>
				<article>
					<span>Frontend</span>
					<strong>Vite + React</strong>
				</article>
				<article>
					<span>Permissions</span>
					<strong>{isAdmin ? 'Full control' : 'Read / create orders'}</strong>
				</article>
			</div>
		</section>
	);
}

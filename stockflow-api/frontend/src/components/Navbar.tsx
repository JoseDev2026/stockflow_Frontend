import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	const handleLogout = () => {
		logout();
		navigate('/login');
	};

	return (
		<header className="topbar">
			<div className="topbar__brand">
				<p className="topbar__eyebrow">StockFlow</p>
				<h1 className="topbar__title">Inventory control panel</h1>
				<p className="topbar__subtitle">React dashboard for inventory, orders, and reports</p>
			</div>

			<nav className="topbar__nav">
				<NavLink
					to="/dashboard"
					className={({ isActive }) => `topbar__link${isActive ? ' topbar__link--active' : ''}`}
				>
					Dashboard
				</NavLink>
				<NavLink
					to="/products"
					className={({ isActive }) => `topbar__link${isActive ? ' topbar__link--active' : ''}`}
				>
					Products
				</NavLink>
				<NavLink
					to="/orders"
					className={({ isActive }) => `topbar__link${isActive ? ' topbar__link--active' : ''}`}
				>
					Orders
				</NavLink>
				{user?.role === 'ADMIN' ? (
					<NavLink
						to="/reports"
						className={({ isActive }) => `topbar__link${isActive ? ' topbar__link--active' : ''}`}
					>
						Reports
					</NavLink>
				) : null}
			</nav>

			<div className="topbar__session">
				<div className="topbar__session-meta">
					<strong>{user?.name}</strong>
					<span>{user?.role}</span>
				</div>
				<button type="button" onClick={handleLogout} className="secondary-button">
					Logout
				</button>
			</div>
		</header>
	);
}

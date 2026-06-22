import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <section className="not-found-card">
        <p className="page-header__eyebrow">404</p>
        <h2>Page not found</h2>
        <p>The route you requested does not exist. Use the navigation below to get back on track.</p>

        <div className="not-found-actions">
          <Link to="/dashboard" className="secondary-button">
            Go to dashboard
          </Link>
          <Link to="/products" className="secondary-button">
            Open products
          </Link>
        </div>
      </section>
    </main>
  );
}
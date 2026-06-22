import { useEffect, useState } from 'react';
import { reportService } from '../services/reportService';
import type { Product } from '../types/Product';
import MessageBanner from '../components/MessageBanner';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';

export default function Reportes() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReport = async () => {
      setLoading(true);
      setError('');

      try {
        const nextProducts = await reportService.getLowStock();
        setProducts(nextProducts);
      } catch (err) {
        setError(getApiErrorMessage(err, 'We could not load the low-stock report.'));
      } finally {
        setLoading(false);
      }
    };

    void loadReport();
  }, []);

  return (
    <section className="page-shell reports-page">
      <div className="page-header">
        <div>
          <p className="page-header__eyebrow">Reports</p>
          <h2>Low stock alert</h2>
          <p>Products at or below their minimum threshold are highlighted here.</p>
        </div>
      </div>

      {error ? <MessageBanner kind="error" title="Report unavailable">{error}</MessageBanner> : null}

      <div className="card list-card">
        <div className="list-card__header">
          <h3>Low stock products</h3>
          <span>{loading ? 'Loading...' : `${products.length} items`}</span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Min stock</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="warning-row">
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category?.name ?? product.categoryId}</td>
                  <td>{product.stock}</td>
                  <td>{product.minStock}</td>
                  <td>${product.price.toFixed(2)}</td>
                </tr>
              ))}
              {!loading && products.length === 0 ? (
                <tr>
                  <td colSpan={6}>There are no low-stock products right now.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
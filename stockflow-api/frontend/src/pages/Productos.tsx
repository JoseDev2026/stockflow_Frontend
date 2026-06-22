import { FormEvent, useEffect, useMemo, useState } from 'react';
import { productService } from '../services/productService';
import type { Category, Product, ProductPayload } from '../types/Product';
import { useAuth } from '../context/AuthContext';
import MessageBanner from '../components/MessageBanner';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';

const emptyForm: ProductPayload = {
  name: '',
  sku: '',
  stock: 0,
  minStock: 0,
  price: 0,
  categoryId: 0,
};

export default function Productos() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductPayload>(emptyForm);
  const [categoryName, setCategoryName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | number>('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [nextProducts, nextCategories] = await Promise.all([
        productService.getAll(),
        productService.getCategories(),
      ]);

      setProducts(nextProducts);
      setCategories(nextCategories);
      if (!form.categoryId && nextCategories.length > 0) {
        setForm((current) => ({ ...current, categoryId: nextCategories[0].id }));
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'We could not load products or categories.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedCategoryName = useMemo(() => {
    const selected = categories.find((category) => category.id === form.categoryId);
    return selected?.name ?? 'Choose a category';
  }, [categories, form.categoryId]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [product.name, product.sku, product.category?.name ?? '']
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter;
      const matchesLowStock = !lowStockOnly || product.stock <= product.minStock;

      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [categoryFilter, lowStockOnly, products, searchTerm]);

  const lowStockCount = useMemo(
    () => products.filter((product) => product.stock <= product.minStock).length,
    [products],
  );

  const resetForm = () => {
    setForm((current) => ({ ...emptyForm, categoryId: current.categoryId || categories[0]?.id || 0 }));
    setEditingId(null);
  };

 const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {

event.preventDefault();

setSaving(true);

setError('');

setMessage('');

try {

let categoryId = form.categoryId;

const existingCategory = categories.find(

(category) =>

category.name.toLowerCase() ===

categoryName.trim().toLowerCase()

);

if (existingCategory) {

categoryId = existingCategory.id;

} else {

const newCategory = await productService.createCategory(

categoryName.trim()

);

categoryId = newCategory.id;

}

const payload = {

...form,

categoryId,

};

if (editingId === null) {

await productService.create(payload);

setMessage('Product created successfully.');

} else {

await productService.update(editingId, payload);

setMessage('Product updated successfully.');

}

resetForm();

await loadData();

} catch (err) {

setError(

getApiErrorMessage(

err,

'We could not save the product. Review the form and try again.'

)

);

} finally {

setSaving(false);

}

};

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      stock: product.stock,
      minStock: product.minStock,
      price: product.price,
      categoryId: product.categoryId,
    });
    setCategoryName(product.category?.name ?? '');
    setMessage('Editing mode enabled.');
  };

  const handleDelete = async (productId: number) => {
    const confirmed = window.confirm('Delete this product?');
    if (!confirmed) {
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      await productService.remove(productId);
      setMessage('Product deleted successfully.');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'We could not delete the product.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-shell products-page">
      <div className="page-header">
        <div>
          <p className="page-header__eyebrow">Products</p>
          <h2>Inventory catalog</h2>
          <p>Manage products and keep the low-stock pipeline ready.</p>
        </div>

        {editingId !== null ? (
          <button type="button" className="secondary-button" onClick={resetForm}>
            Cancel editing
          </button>
        ) : null}
      </div>

      {error ? <MessageBanner kind="error" title="Product action failed">{error}</MessageBanner> : null}
      {message ? <MessageBanner kind="success" title="Done">{message}</MessageBanner> : null}

      <div className="products-grid">
        {isAdmin ? (
          <form className="card form-card" onSubmit={handleSubmit}>
            <h3>{editingId === null ? 'Create product' : 'Edit product'}</h3>

            <label>
              Name
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </label>

            <label>
              SKU
              <input
                value={form.sku}
                onChange={(event) => setForm({ ...form, sku: event.target.value })}
                required
              />
            </label>

            <div className="form-row">
              <label>
                Stock
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(event) => setForm({ ...form, stock: Number(event.target.value) })}
                  required
                />
              </label>

              <label>
                Min stock
                <input
                  type="number"
                  min={0}
                  value={form.minStock}
                  onChange={(event) => setForm({ ...form, minStock: Number(event.target.value) })}
                  required
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Price
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: Number(event.target.value) })}
                  required
                />
              </label>

             <label>
  Category
  <input
    list="categories-list"
    value={categoryName}
    onChange={(event) => setCategoryName(event.target.value)}
    placeholder="Write or select a category"
    required
  />

  <datalist id="categories-list">
    {categories.map((category) => (
      <option
        key={category.id}
        value={category.name}
      />
    ))}
  </datalist>
</label>
            </div>

            <p className="helper-text">Selected category: {selectedCategoryName}</p>

            <button type="submit" disabled={saving || categories.length === 0}>
              {saving ? 'Saving...' : editingId === null ? 'Create product' : 'Update product'}
            </button>
          </form>
        ) : (
          <div className="card form-card read-only-card">
            <h3>Inventory access</h3>
            <p className="helper-text">You can view products, but only ADMIN users can create, edit, or delete them.</p>
          </div>
        )}

        <div className="card list-card">
          <div className="list-card__header">
            <div>
              <h3>Current products</h3>
              <span className="list-card__subtitle">
                {loading ? 'Loading...' : `${filteredProducts.length} shown of ${products.length} items`}
              </span>
            </div>

            <span className="status-pill status-pill--warning">Low stock: {lowStockCount}</span>
          </div>

          <div className="filters-bar">
            <label>
              Search
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Name, SKU, or category"
              />
            </label>

            <label>
              Category
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}>
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="filter-toggle">
              <span>Low stock only</span>
              <input type="checkbox" checked={lowStockOnly} onChange={(event) => setLowStockOnly(event.target.checked)} />
            </label>

            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('all');
                setLowStockOnly(false);
              }}
            >
              Reset filters
            </button>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Stock</th>
                  <th>Min</th>
                  <th>Price</th>
                  <th>Category</th>
                  {isAdmin ? <th>Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className={product.stock <= product.minStock ? 'warning-row' : ''}>
                    <td>{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.stock}</td>
                    <td>{product.minStock}</td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>{product.category?.name ?? product.categoryId}</td>
                    {isAdmin ? (
                      <td>
                        <div className="action-group">
                          <button type="button" className="ghost-button" onClick={() => handleEdit(product)}>
                            Edit
                          </button>
                          <button type="button" className="danger-button" onClick={() => handleDelete(product.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
                {!loading && filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6}>No products available yet.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
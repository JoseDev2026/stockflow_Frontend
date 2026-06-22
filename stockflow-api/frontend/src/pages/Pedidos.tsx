import { FormEvent, useEffect, useMemo, useState } from 'react';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';
import type { CreateOrderItemPayload, Order, OrderStatus } from '../types/Order';
import type { Product } from '../types/Product';
import { useAuth } from '../context/AuthContext';
import MessageBanner from '../components/MessageBanner';
import { getApiErrorMessage } from '../utils/getApiErrorMessage';

type DraftItem = {
  productId: number;
  quantity: number;
};

const statusOptions: OrderStatus[] = ['PENDING', 'DISPATCHED', 'CANCELLED'];

export default function Pedidos() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<DraftItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [orderId, setOrderId] = useState('');
  const [status, setStatus] = useState<OrderStatus>('PENDING');
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const nextProducts = await productService.getAll();
        setProducts(nextProducts);

        if (nextProducts.length > 0 && items.length === 0) {
          setItems([{ productId: nextProducts[0].id, quantity: 1 }]);
        }
      } catch (err) {
        setError(getApiErrorMessage(err, 'We could not load the products needed to create orders.'));
      } finally {
        setLoading(false);
      }
    };

    void loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const orderItemsPayload = useMemo<CreateOrderItemPayload[]>(
    () =>
      items
        .filter((item) => item.productId > 0 && item.quantity > 0)
        .map((item) => ({ productId: item.productId, quantity: item.quantity })),
    [items],
  );

  const subtotal = useMemo(() => {
    return items.reduce((total, item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) {
        return total;
      }

      return total + product.price * item.quantity;
    }, 0);
  }, [items, products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = productSearch.trim().toLowerCase();

    if (normalizedSearch.length === 0) {
      return products;
    }

    return products.filter((product) => {
      return [product.name, product.sku, product.category?.name ?? '']
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch);
    });
  }, [productSearch, products]);

  const updateItem = (index: number, changes: Partial<DraftItem>) => {
    setItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...changes } : item)));
  };

  const addItem = () => {
    const fallbackProductId = products[0]?.id ?? 0;
    setItems((current) => [...current, { productId: fallbackProductId, quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const createOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      if (orderItemsPayload.length === 0) {
        throw new Error('Add at least one item');
      }

      const created = await orderService.create({ items: orderItemsPayload });
      setCurrentOrder(created);
      setMessage(`Order ${created.id} created successfully.`);

      if (products.length > 0) {
        setItems([{ productId: products[0].id, quantity: 1 }]);
      }

      const refreshedProducts = await productService.getAll();
      setProducts(refreshedProducts);
    } catch (err) {
      setError(getApiErrorMessage(err, 'We could not create the order. Check the quantities and try again.'));
    } finally {
      setSaving(false);
    }
  };

  const lookupOrder = async () => {
    const parsedId = Number(orderId);

    if (!parsedId || Number.isNaN(parsedId)) {
      setError('Enter a valid order ID.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const order = await orderService.getById(parsedId);
      setCurrentOrder(order);
      setStatus(order.status);
      setMessage(`Order ${order.id} loaded.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'We could not find that order.'));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async () => {
    if (!currentOrder) {
      setError('Load an order first.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const updated = await orderService.updateStatus(currentOrder.id, { status });
      setCurrentOrder(updated);
      setMessage(`Order ${updated.id} updated to ${updated.status}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'We could not update the order status.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-shell orders-page">
      <div className="page-header">
        <div>
          <p className="page-header__eyebrow">Orders</p>
          <h2>Create and inspect purchase orders</h2>
          <p>Operators can create orders. Admin users can also change the status of loaded orders.</p>
        </div>
      </div>

      {error ? <MessageBanner kind="error" title="Order action failed">{error}</MessageBanner> : null}
      {message ? <MessageBanner kind="success" title="Done">{message}</MessageBanner> : null}

      <div className="orders-grid">
        <form className="card form-card" onSubmit={createOrder}>
          <h3>New order</h3>

          <label>
            Filter products
            <input
              type="search"
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="Search by name, SKU, or category"
            />
          </label>

          {items.map((item, index) => {
            const selectedProduct = products.find((product) => product.id === item.productId);
            const visibleProducts = filteredProducts.length > 0 ? filteredProducts : products;

            return (
              <div key={`${item.productId}-${index}`} className="order-item-row">
                <label>
                  Product
                  <select
                    value={item.productId}
                    onChange={(event) => updateItem(index, { productId: Number(event.target.value) })}
                    required
                  >
                    <option value={0}>Select</option>
                    {visibleProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {product.sku}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Quantity
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })}
                    required
                  />
                </label>

                <div className="order-item-meta">
        					<span>{selectedProduct ? `$${(selectedProduct.price * item.quantity).toFixed(2)}` : 'No price'}</span>
                  <button type="button" className="ghost-button" onClick={() => removeItem(index)} disabled={items.length === 1}>
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

                  {filteredProducts.length === 0 ? <p className="helper-text">No products match the search. Reset or change the filter to add items.</p> : null}

          <div className="order-actions-inline">
            <button type="button" className="secondary-button" onClick={addItem}>
              Add item
            </button>
            <button type="submit" disabled={saving || orderItemsPayload.length === 0 || loading}>
              {saving ? 'Creating...' : 'Create order'}
            </button>
          </div>

          <p className="helper-text">Estimated total: ${subtotal.toFixed(2)}</p>
        </form>

        <div className="card form-card">
          <h3>Lookup order</h3>

          <label>
            Order ID
            <input value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="Example: 12" />
          </label>

          <div className="order-actions-inline">
            <button type="button" className="secondary-button" onClick={lookupOrder} disabled={saving}>
              Search
            </button>
          </div>

          {currentOrder ? (
            <div className="order-summary">
              <div className="order-summary__header">
                <div>
                  <span>Order #{currentOrder.id}</span>
                  <strong>{currentOrder.status}</strong>
                </div>
                <small>{currentOrder.operator?.name ?? 'Unknown operator'}</small>
              </div>

              <ul className="order-lines">
                {currentOrder.items.map((item) => (
                  <li key={`${item.productId}-${item.quantity}`}>
                    <span>{item.product?.name ?? `Product ${item.productId}`}</span>
                    <span>Qty {item.quantity}</span>
                    <span>${(item.priceAtOrder ?? 0).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="order-total">
                <span>Items</span>
                <strong>{currentOrder.items.length}</strong>
              </div>

              {isAdmin ? (
                <>
                  <label>
                    Status
                    <select value={status} onChange={(event) => setStatus(event.target.value as OrderStatus)}>
                      {statusOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button type="button" onClick={changeStatus} disabled={saving}>
                    Update status
                  </button>
                </>
              ) : (
                <p className="helper-text">Only ADMIN can change order status in the UI.</p>
              )}
            </div>
          ) : (
            <p className="helper-text">Load an order to inspect its items and status.</p>
          )}
        </div>
      </div>
    </section>
  );
}
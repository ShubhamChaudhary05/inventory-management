import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Boxes,
  CheckCircle,
  ClipboardList,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from './api';
import './styles.css';

const emptyProduct = { name: '', sku: '', price: '', quantity_in_stock: '' };
const emptyCustomer = { full_name: '', email: '', phone_number: '' };

function money(value) {
  return Number(value || 0).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

function Message({ message }) {
  if (!message.text) return null;
  const Icon = message.type === 'error' ? XCircle : CheckCircle;
  return (
    <div className={`message ${message.type}`}>
      <Icon size={18} />
      <span>{message.text}</span>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <section className="stat">
      <Icon size={22} />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </section>
  );
}

function ProductPanel({ products, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);

  function submit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      quantity_in_stock: Number(form.quantity_in_stock),
    };
    if (editingId) {
      onUpdate(editingId, payload).then(() => {
        setEditingId(null);
        setForm(emptyProduct);
      });
    } else {
      onCreate(payload).then(() => setForm(emptyProduct));
    }
  }

  function edit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity_in_stock: product.quantity_in_stock,
    });
  }

  return (
    <section className="workspace">
      <form className="panel form" onSubmit={submit}>
        <h2>{editingId ? 'Update Product' : 'Add Product'}</h2>
        <label>
          Product name
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>
          SKU/code
          <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
        </label>
        <label>
          Price
          <input
            required
            min="0.01"
            step="0.01"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </label>
        <label>
          Quantity in stock
          <input
            required
            min="0"
            step="1"
            type="number"
            value={form.quantity_in_stock}
            onChange={(e) => setForm({ ...form, quantity_in_stock: e.target.value })}
          />
        </label>
        <div className="actions">
          <button className="primary" type="submit">
            <Plus size={17} /> {editingId ? 'Save Product' : 'Add Product'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyProduct); }}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="panel table-panel">
        <h2>Products</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{money(product.price)}</td>
                  <td><span className={product.quantity_in_stock <= 5 ? 'stock low' : 'stock'}>{product.quantity_in_stock}</span></td>
                  <td className="row-actions">
                    <button aria-label="Edit product" title="Edit product" onClick={() => edit(product)}><Pencil size={16} /></button>
                    <button aria-label="Delete product" title="Delete product" onClick={() => onDelete(product.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function CustomerPanel({ customers, onCreate, onDelete }) {
  const [form, setForm] = useState(emptyCustomer);

  function submit(event) {
    event.preventDefault();
    onCreate(form).then(() => setForm(emptyCustomer));
  }

  return (
    <section className="workspace">
      <form className="panel form" onSubmit={submit}>
        <h2>Add Customer</h2>
        <label>Full name<input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
        <label>Email address<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Phone number<input required value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} /></label>
        <button className="primary" type="submit"><Plus size={17} /> Add Customer</button>
      </form>
      <div className="panel table-panel">
        <h2>Customers</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th></th></tr></thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.full_name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone_number}</td>
                  <td className="row-actions">
                    <button aria-label="Delete customer" title="Delete customer" onClick={() => onDelete(customer.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function OrderPanel({ products, customers, orders, onCreate, onDelete }) {
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === Number(productId)),
    [products, productId]
  );

  function submit(event) {
    event.preventDefault();
    onCreate({ customer_id: Number(customerId), items: [{ product_id: Number(productId), quantity: Number(quantity) }] })
      .then(() => {
        setProductId('');
        setQuantity(1);
      });
  }

  return (
    <section className="workspace">
      <form className="panel form" onSubmit={submit}>
        <h2>Create Order</h2>
        <label>
          Customer
          <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select customer</option>
            {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.full_name}</option>)}
          </select>
        </label>
        <label>
          Product
          <select required value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>{product.name} ({product.quantity_in_stock} in stock)</option>
            ))}
          </select>
        </label>
        <label>
          Quantity ordered
          <input
            required
            min="1"
            max={selectedProduct?.quantity_in_stock || undefined}
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </label>
        <button className="primary" type="submit"><ShoppingCart size={17} /> Create Order</button>
      </form>
      <div className="panel table-panel">
        <h2>Orders</h2>
        <div className="order-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div>
                <strong>Order #{order.id}</strong>
                <span>{order.customer_name} · {money(order.total_amount)}</span>
              </div>
              <ul>
                {order.items.map((item) => (
                  <li key={item.id}>{item.quantity} x {item.product_name} ({item.sku})</li>
                ))}
              </ul>
              <button aria-label="Delete order" title="Delete order" onClick={() => onDelete(order.id)}><Trash2 size={16} /></button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function App() {
  const [active, setActive] = useState('products');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dashboard, setDashboard] = useState({ total_products: 0, total_customers: 0, total_orders: 0, low_stock_products: 0 });
  const [message, setMessage] = useState({ type: '', text: '' });

  async function refresh() {
    const [summary, productData, customerData, orderData] = await Promise.all([
      api.dashboard(), api.products(), api.customers(), api.orders(),
    ]);
    setDashboard(summary);
    setProducts(productData);
    setCustomers(customerData);
    setOrders(orderData);
  }

  async function run(action, success) {
    try {
      await action();
      await refresh();
      setMessage({ type: 'success', text: success });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  useEffect(() => {
    run(() => refresh(), 'Inventory workspace loaded.');
  }, []);

  return (
    <main>
      <header className="app-header">
        <div>
          <p>Inventory & Order Management</p>
          <h1>Operations Dashboard</h1>
        </div>
        <nav>
          <button className={active === 'products' ? 'active' : ''} onClick={() => setActive('products')}><Boxes size={17} /> Products</button>
          <button className={active === 'customers' ? 'active' : ''} onClick={() => setActive('customers')}><Users size={17} /> Customers</button>
          <button className={active === 'orders' ? 'active' : ''} onClick={() => setActive('orders')}><ClipboardList size={17} /> Orders</button>
        </nav>
      </header>

      <section className="stats">
        <Stat icon={Boxes} label="Products" value={dashboard.total_products} />
        <Stat icon={Users} label="Customers" value={dashboard.total_customers} />
        <Stat icon={ClipboardList} label="Orders" value={dashboard.total_orders} />
        <Stat icon={ShoppingCart} label="Low Stock" value={dashboard.low_stock_products} />
      </section>
      <Message message={message} />

      {active === 'products' && (
        <ProductPanel
          products={products}
          onCreate={(payload) => run(() => api.createProduct(payload), 'Product created.')}
          onUpdate={(id, payload) => run(() => api.updateProduct(id, payload), 'Product updated.')}
          onDelete={(id) => run(() => api.deleteProduct(id), 'Product deleted.')}
        />
      )}
      {active === 'customers' && (
        <CustomerPanel
          customers={customers}
          onCreate={(payload) => run(() => api.createCustomer(payload), 'Customer created.')}
          onDelete={(id) => run(() => api.deleteCustomer(id), 'Customer deleted.')}
        />
      )}
      {active === 'orders' && (
        <OrderPanel
          products={products}
          customers={customers}
          orders={orders}
          onCreate={(payload) => run(() => api.createOrder(payload), 'Order created and inventory updated.')}
          onDelete={(id) => run(() => api.deleteOrder(id), 'Order deleted.')}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

import React, { useEffect, useState, useMemo } from 'react';
import ProductGrid from './components/ProductGrid.jsx';
import Cart from './components/Cart.jsx';
import Checkout from './components/Checkout.jsx';
import ReceiptModal from './components/ReceiptModal.jsx';
import { formatINR } from './utils/currency.js';

const api = {
  async getProducts() {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },
  async getCart() {
    const res = await fetch('/api/cart');
    if (!res.ok) throw new Error('Failed to fetch cart');
    return res.json();
  },
  async addToCart(productId, qty = 1) {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, qty })
    });
    if (!res.ok) throw new Error('Failed to add to cart');
    return res.json();
  },
  async removeFromCart(id) {
    const res = await fetch(`/api/cart/${id}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 204) throw new Error('Failed to remove from cart');
  },
  async updateCart(id, qty) {
    const res = await fetch(`/api/cart/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ qty })
    });
    if (!(res.ok || res.status === 204)) throw new Error('Failed to update cart');
    return res.status === 204 ? null : res.json();
  },
  async checkout(payload) {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Checkout failed');
    return res.json();
  }
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, c] = await Promise.all([api.getProducts(), api.getCart()]);
      setProducts(p);
      setCart(c);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const add = async (productId) => {
    try {
      await api.addToCart(productId, 1);
      const c = await api.getCart();
      setCart(c);
    } catch (e) { setError(e.message); }
  };

  const remove = async (id) => {
    try {
      await api.removeFromCart(id);
      const c = await api.getCart();
      setCart(c);
    } catch (e) { setError(e.message); }
  };

  const updateQty = async (id, qty) => {
    try {
      await api.updateCart(id, qty);
      const c = await api.getCart();
      setCart(c);
    } catch (e) { setError(e.message); }
  };

  const onCheckout = async (form) => {
    try {
      const rec = await api.checkout(form);
      setReceipt(rec);
      const c = await api.getCart();
      setCart(c);
    } catch (e) { setError(e.message); }
  };

  const count = useMemo(() => cart.items.reduce((s, i) => s + i.qty, 0), [cart]);

  return (
    <div className="container">
      <header className="header">
        <h1>Mock E-Com Cart</h1>
  <div className="cart-summary">Items: {count} • Total: {formatINR(cart.total)}</div>
      </header>
      {error && <div className="error">{error}</div>}
      {loading ? (
        <div className="loading">Loading…</div>
      ) : (
        <main className="grid">
          <section>
            <h2>Products</h2>
            <ProductGrid products={products} onAdd={add} />
          </section>
          <aside>
            <h2>Cart</h2>
            <Cart cart={cart} onRemove={remove} onUpdate={updateQty} />
            <h2>Checkout</h2>
            <Checkout onSubmit={onCheckout} />
          </aside>
        </main>
      )}
      <footer className="footer">React + Express + SQLite • Mock Checkout Only<p> MADE BY MAYANK</p></footer>
      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}

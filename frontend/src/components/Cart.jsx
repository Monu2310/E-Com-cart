import React from 'react';
import { formatINR } from '../utils/currency.js';

export default function Cart({ cart, onRemove, onUpdate }) {
  if (!cart.items?.length) return <div className="empty">Your cart is empty.</div>;
  return (
    <div className="cart">
      {cart.items.map(item => (
        <div className="cart-item" key={item.id}>
          <div>
            <div className="name">{item.name}</div>
            <div className="muted">Qty: {item.qty}</div>
          </div>
          <div className="right">
            <div className="line-total">{formatINR(item.lineTotal)}</div>
            <div className="qty-actions">
              <button className="link" onClick={() => onUpdate(item.id, Math.max(0, item.qty - 1))}>−</button>
              <button className="link" onClick={() => onUpdate(item.id, item.qty + 1)}>+</button>
              <button className="link" onClick={() => onRemove(item.id)}>Remove</button>
            </div>
          </div>
        </div>
      ))}
  <div className="cart-total">Total: {formatINR(cart.total)}</div>
    </div>
  );
}

import React from 'react';
import { formatINR } from '../utils/currency.js';

export default function ProductGrid({ products, onAdd }) {
  return (
    <div className="products">
      {products.map(p => (
        <div className="card" key={p.id}>
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/placeholder.svg'; }}
          />
          <div className="card-body">
            <div className="title">{p.name}</div>
            <div className="price">{formatINR(p.price)}</div>
            <button onClick={() => onAdd(p.id)}>Add to Cart</button>
          </div>
        </div>
      ))}
    </div>
  );
}

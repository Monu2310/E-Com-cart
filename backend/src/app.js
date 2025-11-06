import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import db, { initDb } from './db.js';

export const createApp = () => {
  initDb();

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(morgan('dev'));

  // GET /api/products
  app.get('/api/products', (req, res) => {
    db.all('SELECT id, name, price, image FROM products', (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json(rows);
    });
  });

  // GET /api/cart
  app.get('/api/cart', (req, res) => {
    const query = `
      SELECT c.id, p.id as productId, p.name, p.price, p.image, c.qty,
             ROUND(p.price * c.qty, 2) as lineTotal
      FROM cart c JOIN products p ON c.productId = p.id;
    `;
    db.all(query, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      const total = rows.reduce((sum, r) => sum + r.lineTotal, 0);
      res.json({ items: rows, total: Number(total.toFixed(2)) });
    });
  });

  // POST /api/cart { productId, qty }
  app.post('/api/cart', (req, res) => {
    const { productId, qty = 1 } = req.body || {};
    if (!productId || qty <= 0) return res.status(400).json({ error: 'Invalid payload' });

    db.get('SELECT id FROM products WHERE id = ?', [productId], (err, product) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      if (!product) return res.status(404).json({ error: 'Product not found' });

      // If exists in cart, update qty; else insert
      db.get('SELECT id, qty FROM cart WHERE productId = ?', [productId], (err2, row) => {
        if (err2) return res.status(500).json({ error: 'DB error' });
        if (row) {
          const newQty = row.qty + qty;
          db.run('UPDATE cart SET qty = ? WHERE id = ?', [newQty, row.id], function (err3) {
            if (err3) return res.status(500).json({ error: 'DB error' });
            res.status(200).json({ id: row.id, productId, qty: newQty });
          });
        } else {
          db.run('INSERT INTO cart (productId, qty) VALUES (?, ?)', [productId, qty], function (err3) {
            if (err3) return res.status(500).json({ error: 'DB error' });
            res.status(201).json({ id: this.lastID, productId, qty });
          });
        }
      });
    });
  });

  // DELETE /api/cart/:id
  app.delete('/api/cart/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid id' });
    db.run('DELETE FROM cart WHERE id = ?', [id], function (err) {
      if (err) return res.status(500).json({ error: 'DB error' });
      if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
      res.status(204).send();
    });
  });

  // PATCH /api/cart/:id { qty }
  app.patch('/api/cart/:id', (req, res) => {
    const id = Number(req.params.id);
    const { qty } = req.body || {};
    if (!id || qty == null) return res.status(400).json({ error: 'Invalid payload' });
    if (qty <= 0) {
      db.run('DELETE FROM cart WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: 'DB error' });
        if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
        res.status(204).send();
      });
    } else {
      db.run('UPDATE cart SET qty = ? WHERE id = ?', [qty, id], function (err) {
        if (err) return res.status(500).json({ error: 'DB error' });
        if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ id, qty });
      });
    }
  });

  // POST /api/checkout { name, email } returns mock receipt
  app.post('/api/checkout', (req, res) => {
    const { name, email } = req.body || {};
    if (!name || !email) return res.status(400).json({ error: 'Missing name/email' });

    const q = `
      SELECT p.price, c.qty FROM cart c JOIN products p ON c.productId = p.id;
    `;
    db.all(q, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      const total = rows.reduce((sum, r) => sum + r.price * r.qty, 0);
      const receipt = {
        name,
        email,
        total: Number(total.toFixed(2)),
        timestamp: new Date().toISOString(),
        items: rows.length
      };
      // Clear cart after checkout
      db.run('DELETE FROM cart', () => {
        res.json(receipt);
      });
    });
  });

  // Health
  app.get('/health', (_req, res) => res.json({ ok: true }));

  return app;
};

import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isTest = process.env.NODE_ENV === 'test';
const dbPath = isTest ? ':memory:' : path.join(__dirname, '..', 'data.sqlite');

sqlite3.verbose();
const db = new sqlite3.Database(dbPath);

export function initDb() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL,
      qty INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY(productId) REFERENCES products(id)
    )`);
  });
}

export function seedProducts() {
  const products = [
    { id: 1, name: 'Wireless Headphones', price: 4999, image: 'https://picsum.photos/id/1060/600/400' },
    { id: 2, name: 'Smart Watch', price: 7999, image: 'https://picsum.photos/id/1069/600/400' },
    { id: 3, name: 'Bluetooth Speaker', price: 2999, image: 'https://picsum.photos/id/1059/600/400' },
    { id: 4, name: 'USB-C Charger', price: 799, image: 'https://picsum.photos/id/1080/600/400' },
    { id: 5, name: 'Mechanical Keyboard', price: 5499, image: 'https://picsum.photos/id/1011/600/400' },
    { id: 6, name: 'Gaming Mouse', price: 2499, image: 'https://picsum.photos/id/1025/600/400' }
  ];

  db.serialize(() => {
    db.run('DELETE FROM products');
    const stmt = db.prepare('INSERT INTO products (id, name, price, image) VALUES (?, ?, ?, ?)');
    products.forEach(p => stmt.run(p.id, p.name, p.price, p.image));
    stmt.finalize();
  });
}

export default db;

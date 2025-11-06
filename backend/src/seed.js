import { initDb, seedProducts } from './db.js';

initDb();
seedProducts();
console.log('Seeded products.');

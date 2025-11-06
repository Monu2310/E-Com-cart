import { createApp } from './app.js';
import { seedProducts } from './db.js';

const app = createApp();
const PORT = process.env.PORT || 4000;

// Seed products on start (idempotent enough for demo)
seedProducts();

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});

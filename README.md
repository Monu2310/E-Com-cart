# Mock E-Com Cart (Vibe Commerce)

Full-stack shopping cart app with React (frontend), Node/Express (backend), and SQLite (DB). Handles add/remove items, totals, and a mock checkout (no real payments).

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: SQLite (file for dev, in-memory for tests)
- Tests: Jest + Supertest (backend)

## Monorepo Structure
- `backend/` — Express server, REST APIs, SQLite DB, tests
- `frontend/` — React app with products grid, cart, checkout, receipt modal

## APIs
- GET `/api/products` → 5-10 mock items `[ { id, name, price, image } ]`
- GET `/api/cart` → `{ items: [ { id, productId, name, price, qty, lineTotal } ], total }`
- POST `/api/cart` body: `{ productId, qty }` → add/update item
- PATCH `/api/cart/:id` body: `{ qty }` → update quantity (qty <= 0 deletes)
- DELETE `/api/cart/:id` → remove cart row by id
- POST `/api/checkout` body: `{ name, email }` → `{ name, email, total, items, timestamp }` and clears cart

## Setup
Prereqs: Node 18+ (macOS ok), npm.

1) Install dependencies
- Root (installs workspaces)
  - `npm install`

2) Run the apps
- Single command (both backend and frontend)
  - `npm run dev` → backend http://localhost:4000, frontend http://localhost:5173

3) Seed/reset products (optional)
- `cd backend && npm run seed`

4) Run backend tests
- `npm test`

## Frontend Features
- Products grid with "Add to Cart"
- Cart view: items, qty, line totals, remove item, change qty via +/-
- Checkout form (name/email) → receipt modal with timestamp
- Responsive layout

## Bonus Notes
- Persistence: SQLite file `backend/data.sqlite` stores products and cart.
- Error handling: Basic 4xx/5xx messages surfaced in UI.
- Fake Store API integration: For simplicity, using seeded products. Could add a background sync route to pull from https://fakestoreapi.com later.

## Demo Video
Record a 1–2 min Loom/YouTube (unlisted) demo covering:
- Browse products and add to cart
- View cart totals and remove or update an item
- Fill checkout form and submit → receipt modal
- Quick peek at tests (`npm test`) and code structure

## Troubleshooting
- If frontend can’t reach backend, ensure backend runs on port 4000 and Vite proxy is active (5173).
- To reset cart: restart server or call checkout; or run `DELETE FROM cart` via a DB browser.

---
© 2025 Mock assignment implementation.

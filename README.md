# Kioto Bazar

A small marketplace app: browse products, add them to a cart, and check out.

## Structure

- `server/` — Express REST API (products, cart, checkout), in-memory data store
- `client/` — React (Vite) frontend

## Running locally

```bash
npm run install:all   # installs server + client dependencies
npm run dev            # runs the API (port 4000) and the client (port 5173) together
```

Then open http://localhost:5173. The client proxies `/api` requests to the server.

## API

- `GET /api/products` — list products
- `GET /api/cart?cartId=` — get (or create) a cart
- `POST /api/cart` — add an item `{ cartId, productId, quantity }`
- `DELETE /api/cart/:productId?cartId=` — remove an item from the cart
- `POST /api/checkout` — place an order from the current cart `{ cartId }`

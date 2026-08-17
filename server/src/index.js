import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { products } from "./products.js";

const app = express();
app.use(cors());
app.use(express.json());

// In-memory cart store, keyed by cartId (a simple stand-in for a session/user).
const carts = new Map();

function getOrCreateCart(cartId) {
  if (!cartId || !carts.has(cartId)) {
    const id = randomUUID();
    carts.set(id, { id, items: [] });
    return carts.get(id);
  }
  return carts.get(cartId);
}

function cartTotal(cart) {
  return cart.items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

function serializeCart(cart) {
  return {
    id: cart.id,
    items: cart.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        name: product?.name,
        price: product?.price,
        quantity: item.quantity,
      };
    }),
    total: Number(cartTotal(cart).toFixed(2)),
  };
}

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.get("/api/cart", (req, res) => {
  const cart = getOrCreateCart(req.query.cartId);
  res.json(serializeCart(cart));
});

app.post("/api/cart", (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  const cart = getOrCreateCart(req.body.cartId);
  const existing = cart.items.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ productId, quantity });
  }
  res.json(serializeCart(cart));
});

app.delete("/api/cart/:productId", (req, res) => {
  const cart = getOrCreateCart(req.query.cartId);
  cart.items = cart.items.filter((item) => item.productId !== req.params.productId);
  res.json(serializeCart(cart));
});

app.post("/api/checkout", (req, res) => {
  const cart = getOrCreateCart(req.body.cartId);
  if (cart.items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }
  const order = {
    orderId: randomUUID(),
    items: serializeCart(cart).items,
    total: cartTotal(cart),
    placedAt: new Date().toISOString(),
  };
  cart.items = [];
  res.json(order);
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Kioto API listening on port ${port}`);
});

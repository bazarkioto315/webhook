import { useEffect, useState } from "react";
import {
  fetchProducts,
  fetchCart,
  addToCart,
  removeFromCart,
  checkout,
} from "./api";
import "./App.css";

function ProductCard({ product, onAdd }) {
  return (
    <div className="product-card">
      <div className="product-category">{product.category}</div>
      <h3>{product.name}</h3>
      <div className="product-price">${product.price.toFixed(2)}</div>
      <button onClick={() => onAdd(product.id)}>Add to cart</button>
    </div>
  );
}

function CartPanel({ cart, onRemove, onCheckout, checkingOut }) {
  if (!cart) return null;
  return (
    <aside className="cart-panel">
      <h2>Your Cart</h2>
      {cart.items.length === 0 ? (
        <p className="cart-empty">Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-items">
            {cart.items.map((item) => (
              <li key={item.productId}>
                <div>
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-meta">
                    {item.quantity} × ${item.price.toFixed(2)}
                  </div>
                </div>
                <button
                  className="remove-btn"
                  onClick={() => onRemove(item.productId)}
                  aria-label={`Remove ${item.name}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="cart-total">Total: ${cart.total.toFixed(2)}</div>
          <button
            className="checkout-btn"
            onClick={onCheckout}
            disabled={checkingOut}
          >
            {checkingOut ? "Placing order…" : "Checkout"}
          </button>
        </>
      )}
    </aside>
  );
}

function OrderConfirmation({ order, onClose }) {
  return (
    <div className="order-overlay">
      <div className="order-confirmation">
        <h2>Order placed!</h2>
        <p>Thanks for shopping at Kioto Bazar.</p>
        <p className="order-id">Order ID: {order.orderId}</p>
        <ul>
          {order.items.map((item) => (
            <li key={item.productId}>
              {item.quantity} × {item.name} — $
              {(item.price * item.quantity).toFixed(2)}
            </li>
          ))}
        </ul>
        <div className="order-total">Total: ${order.total.toFixed(2)}</div>
        <button onClick={onClose}>Continue shopping</button>
      </div>
    </div>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(null);
  const [error, setError] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCart()])
      .then(([productList, cartData]) => {
        setProducts(productList);
        setCart(cartData);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function handleAdd(productId) {
    try {
      const updated = await addToCart(productId, 1);
      setCart(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(productId) {
    try {
      const updated = await removeFromCart(productId);
      setCart(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCheckout() {
    setCheckingOut(true);
    setError("");
    try {
      const placedOrder = await checkout();
      setOrder(placedOrder);
      setCart(await fetchCart());
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Kioto Bazar</h1>
        <div className="cart-summary">
          🛒 {cart?.items.reduce((n, i) => n + i.quantity, 0) || 0} items
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <main className="app-main">
        <section className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={handleAdd} />
          ))}
        </section>
        <CartPanel
          cart={cart}
          onRemove={handleRemove}
          onCheckout={handleCheckout}
          checkingOut={checkingOut}
        />
      </main>

      {order && (
        <OrderConfirmation order={order} onClose={() => setOrder(null)} />
      )}
    </div>
  );
}

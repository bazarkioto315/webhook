const CART_ID_KEY = "kioto_cart_id";

function getCartId() {
  return localStorage.getItem(CART_ID_KEY) || "";
}

function setCartId(id) {
  localStorage.setItem(CART_ID_KEY, id);
}

async function request(path, options) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchProducts() {
  return request("/api/products");
}

export async function fetchCart() {
  const cart = await request(`/api/cart?cartId=${getCartId()}`);
  setCartId(cart.id);
  return cart;
}

export async function addToCart(productId, quantity = 1) {
  const cart = await request("/api/cart", {
    method: "POST",
    body: JSON.stringify({ cartId: getCartId(), productId, quantity }),
  });
  setCartId(cart.id);
  return cart;
}

export async function removeFromCart(productId) {
  const cart = await request(`/api/cart/${productId}?cartId=${getCartId()}`, {
    method: "DELETE",
  });
  setCartId(cart.id);
  return cart;
}

export async function checkout() {
  return request("/api/checkout", {
    method: "POST",
    body: JSON.stringify({ cartId: getCartId() }),
  });
}

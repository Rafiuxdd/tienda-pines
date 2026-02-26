export type CartItem = { productId: string; qty: number };

const KEY = "cart_v1";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(cart));
}

export function addToCart(productId: string, qty = 1) {
  const cart = getCart();
  const found = cart.find((x) => x.productId === productId);
  if (found) found.qty += qty;
  else cart.push({ productId, qty });
  saveCart(cart);
}

export function setQty(productId: string, qty: number) {
  const cart = getCart()
    .map((x) => (x.productId === productId ? { ...x, qty } : x))
    .filter((x) => x.qty > 0);
  saveCart(cart);
}

export function removeFromCart(productId: string) {
  const cart = getCart().filter((x) => x.productId !== productId);
  saveCart(cart);
}

export function clearCart() {
  saveCart([]);
}
const CART_KEY = 'ripoma_cart';
const COUPON_KEY = 'ripoma_cart_coupon';

const toStockLimit = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : null;
};

/** Max units of an item that can be in the cart (null = unknown / unlimited). */
export const getMaxQty = (item) => toStockLimit(item?.stock);

const clampQty = (qty, stock) => {
  const n = Math.max(1, parseInt(qty, 10) || 1);
  return stock != null && stock > 0 ? Math.min(n, stock) : n;
};

export const toCartSnapshot = (product, qty = 1) => ({
  id: product.id,
  name: product.name,
  sku: product.sku,
  sellingPrice: Number(product.sellingPrice) || 0,
  currency: product.currency || 'LKR',
  images: product.images || [],
  brand: product.brand || null,
  unit: product.unit || null,
  weight: product.weight ?? null,
  stock: toStockLimit(product.totalStock ?? product.stock),
  qty: clampQty(qty, toStockLimit(product.totalStock ?? product.stock))
});

export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
};

export const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event('cart-updated'));
};

export const clearCart = () => {
  saveCart([]);
  return [];
};

export const getCartSubtotal = (cart = getCart()) =>
  cart.reduce((sum, item) => sum + (Number(item.sellingPrice) || 0) * (Number(item.qty) || 0), 0);

export const addToCart = (product, qty = 1) => {
  const amount = Math.max(1, parseInt(qty, 10) || 1);
  const current = getCart();
  const existing = current.find((i) => String(i.id) === String(product.id));
  const snapshot = toCartSnapshot(product, amount);
  const updated = existing
    ? current.map((i) =>
        String(i.id) === String(product.id)
          ? {
              ...toCartSnapshot(
                { ...i, ...snapshot, totalStock: snapshot.stock ?? i.stock },
                i.qty + amount
              )
            }
          : i
      )
    : [...current, snapshot];
  saveCart(updated);
  return updated;
};

/** Store fresh stock levels (e.g. from the server) on cart lines: { [id]: availableQty }. */
export const applyCartStock = (stockById = {}) => {
  let changed = false;
  const updated = getCart().map((i) => {
    if (!Object.prototype.hasOwnProperty.call(stockById, String(i.id))) return i;
    const stock = toStockLimit(stockById[String(i.id)]);
    if (stock === i.stock) return i;
    changed = true;
    return { ...i, stock };
  });
  if (changed) saveCart(updated);
  return changed ? updated : null;
};

export const removeFromCart = (id) => {
  const updated = getCart().filter((i) => String(i.id) !== String(id));
  saveCart(updated);
  return updated;
};

export const updateCartQty = (id, qty) => {
  if (qty < 1) return removeFromCart(id);
  const updated = getCart().map((i) =>
    String(i.id) === String(id) ? { ...i, qty: clampQty(qty, getMaxQty(i)) } : i
  );
  saveCart(updated);
  return updated;
};

/** Number of distinct products (line items) — matches the "N items" label on the cart page. */
export const getCartCount = (cart = getCart()) => cart.length;

/** Total units across all lines. */
export const getCartUnitCount = (cart = getCart()) =>
  cart.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);

/** Lines whose quantity exceeds the known stock. */
export const getOverStockItems = (cart = getCart()) =>
  cart.filter((i) => {
    const max = getMaxQty(i);
    return max != null && Number(i.qty) > max;
  });

export const getStoredCouponCode = () => {
  try {
    return localStorage.getItem(COUPON_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredCouponCode = (code) => {
  const trimmed = (code || '').trim().toUpperCase();
  if (trimmed) localStorage.setItem(COUPON_KEY, trimmed);
  else localStorage.removeItem(COUPON_KEY);
  window.dispatchEvent(new Event('cart-coupon-updated'));
  return trimmed;
};

export const clearStoredCouponCode = () => {
  localStorage.removeItem(COUPON_KEY);
  window.dispatchEvent(new Event('cart-coupon-updated'));
};

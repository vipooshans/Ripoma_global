import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CustomerAuthContext } from '../../context/CustomerAuthContext';
import CustomerNavbar from './CustomerNavbar';
import CartDrawer from './CartDrawer';
import CookieConsentBanner from './CookieConsentBanner';
import { getCart, addToCart as addItem, removeFromCart, updateCartQty, getCartCount, getMaxQty } from '../../utils/cart';
import { getWishlist, getWishlistCount } from '../../utils/wishlist';

const StorefrontContext = createContext(null);

export const useStorefront = () => {
  const ctx = useContext(StorefrontContext);
  if (!ctx) throw new Error('useStorefront must be used within CustomerStorefrontLayout');
  return ctx;
};

const CustomerStorefrontLayout = () => {
  const { logout } = useContext(CustomerAuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [cart, setCart] = useState(getCart);
  const [wishlist, setWishlist] = useState(getWishlist);
  const [cartOpen, setCartOpen] = useState(false);

  const isHome = location.pathname === '/customer';
  const cartCount = getCartCount(cart);
  const wishlistCount = getWishlistCount(wishlist);

  // Scroll to #anchors (e.g. /customer#featured, /customer/help#contact) after navigation.
  useEffect(() => {
    if (!location.hash) return undefined;
    const id = decodeURIComponent(location.hash.slice(1));
    let tries = 0;
    let timer;
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (tries++ < 20) {
        timer = setTimeout(attempt, 150); // content may still be loading
      }
    };
    attempt();
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const sync = () => setCart(getCart());
    window.addEventListener('cart-updated', sync);
    return () => window.removeEventListener('cart-updated', sync);
  }, []);

  useEffect(() => {
    const sync = () => setWishlist(getWishlist());
    window.addEventListener('wishlist-updated', sync);
    return () => window.removeEventListener('wishlist-updated', sync);
  }, []);

  const handleAddToCart = useCallback((product, openDrawer = true, qty = 1) => {
    const before = getCart().find((i) => String(i.id) === String(product.id))?.qty || 0;
    const updated = addItem(product, qty);
    setCart(updated);
    const line = updated.find((i) => String(i.id) === String(product.id));
    const max = getMaxQty(line);
    if (line && max != null && before + (parseInt(qty, 10) || 1) > line.qty) {
      toast.error(`Only ${max} in stock — your cart already has the maximum available.`, { id: `stock-${product.id}` });
    }
    if (openDrawer) {
      setCartOpen(true);
    }
  }, []);

  const handleRemove = useCallback((id) => {
    setCart(removeFromCart(id));
  }, []);

  const handleUpdateQty = useCallback((id, qty) => {
    const line = getCart().find((i) => String(i.id) === String(id));
    const max = getMaxQty(line);
    if (line && max != null && max > 0 && qty > max && qty > line.qty) {
      toast.error(`Only ${max} in stock.`, { id: `stock-${id}` });
      return;
    }
    setCart(updateCartQty(id, qty));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/customer/login');
  };

  const value = {
    cart,
    cartCount,
    wishlistCount,
    cartOpen,
    setCartOpen,
    addToCart: handleAddToCart,
    removeFromCart: handleRemove,
    updateCartQty: handleUpdateQty
  };

  return (
    <StorefrontContext.Provider value={value}>
      <div className="min-h-screen flex flex-col bg-white">
        {!isHome && (
          <CustomerNavbar
            variant="solid"
            cartCount={cartCount}
            wishlistCount={wishlistCount}
            onCartOpen={() => setCartOpen(true)}
            onLogout={handleLogout}
            showSearch
          />
        )}

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          onRemove={handleRemove}
          onUpdateQty={handleUpdateQty}
        />

        <main className="flex-1">
          <Outlet />
        </main>
        <CookieConsentBanner suppressed={cartOpen} />
      </div>
    </StorefrontContext.Provider>
  );
};

export default CustomerStorefrontLayout;

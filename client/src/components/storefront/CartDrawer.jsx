import React, { useContext, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, X, ArrowRight } from 'lucide-react';
import { CustomerAuthContext } from '../../context/CustomerAuthContext';
import { formatPrice } from '../../utils/formatPrice';
import { getCartSubtotal, getMaxQty } from '../../utils/cart';

const CartDrawer = ({ open, onClose, cart, onRemove, onUpdateQty }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useContext(CustomerAuthContext);
  const closeButtonRef = useRef(null);
  const subtotal = getCartSubtotal(cart);
  const hasStockIssue = cart.some((i) => {
    const max = getMaxQty(i);
    return max != null && i.qty > max;
  });

  const handleClose = useCallback(() => {
    if (closeButtonRef.current?.contains(document.activeElement)) {
      document.getElementById('cart-icon-btn')?.focus();
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, handleClose]);

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    }
  }, [open]);

  const goToCart = () => {
    handleClose();
    navigate('/customer/cart');
  };

  const handleCheckout = () => {
    handleClose();
    if (isAuthenticated) {
      navigate('/customer/checkout');
    } else {
      navigate('/customer/login?redirect=%2Fcustomer%2Fcheckout', { state: { from: { pathname: '/customer/checkout' } } });
    }
  };

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        onClick={handleClose}
        aria-label="Close cart"
      />
      <aside
        className="fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 translate-x-0"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-teal-600" />
            <h2 className="font-extrabold text-slate-800 text-base">Your Cart</h2>
            <span className="bg-teal-100 text-teal-700 text-xs font-bold px-2 py-0.5 rounded-full">{cart.length}</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3 p-8">
            <ShoppingCart size={48} className="text-slate-200" />
            <p className="font-semibold">Your cart is empty</p>
            <p className="text-xs text-center">Add products from the catalog to get started</p>
            <Link to="/customer/products" onClick={handleClose} className="text-sm font-bold text-teal-600 hover:text-teal-700 mt-2">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.map((item) => {
              const maxQty = getMaxQty(item);
              const atMax = maxQty != null && item.qty >= maxQty;
              const overStock = maxQty != null && item.qty > maxQty;
              return (
              <div key={item.id} className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center text-slate-300 shrink-0 border border-slate-100">
                  {item.images?.[0] ? (
                    <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <Package size={20} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-xs leading-tight line-clamp-2">{item.name}</p>
                  <p className="text-teal-600 font-bold text-xs mt-1">{formatPrice(item.sellingPrice, item.currency)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.qty - 1)}
                      className="w-6 h-6 bg-slate-200 rounded text-slate-600 text-xs font-bold flex items-center justify-center hover:bg-slate-300 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="text-xs font-bold text-slate-800 w-5 text-center">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.qty + 1)}
                      disabled={atMax}
                      title={atMax ? `Only ${maxQty} in stock` : undefined}
                      className="w-6 h-6 bg-slate-200 rounded text-slate-600 text-xs font-bold flex items-center justify-center hover:bg-slate-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-200"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="ml-auto text-rose-400 hover:text-rose-600 transition-colors text-xs font-bold"
                    >
                      Remove
                    </button>
                  </div>
                  {overStock ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-rose-600">
                      Only {maxQty} in stock —{' '}
                      <button type="button" className="underline" onClick={() => onUpdateQty(item.id, maxQty)}>
                        set to {maxQty}
                      </button>
                    </p>
                  ) : atMax ? (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-600">Only {maxQty} in stock</p>
                  ) : null}
                </div>
              </div>
              );
            })}
          </div>
        )}

        {cart.length > 0 && (
          <div className="border-t border-slate-100 p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-700 text-sm">Subtotal</span>
              <span className="font-extrabold text-slate-900 text-lg">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Shipping &amp; tax calculated on the cart page
            </p>
            <button
              type="button"
              onClick={goToCart}
              className="w-full py-2.5 text-sm font-bold rounded-xl border border-slate-200 text-slate-700 hover:border-teal-300 hover:text-teal-700 transition-colors"
            >
              View cart
            </button>
            {hasStockIssue && (
              <p className="text-[11px] font-semibold text-rose-600">Adjust quantities that exceed stock to check out.</p>
            )}
            <button
              type="button"
              onClick={handleCheckout}
              disabled={hasStockIssue}
              className="w-full py-3 text-sm font-bold rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white transition-colors flex items-center justify-center gap-2"
            >
              <span>Checkout</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;

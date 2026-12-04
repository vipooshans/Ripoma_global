import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'ripoma_cookie_consent_v1';

/**
 * Bottom cookie notice.
 * - Sits below drawers / modals (z-30) and hides entirely while one is open (`suppressed`).
 * - Reserves its own height as bottom padding on <body> so it never covers page content.
 * - Compact on mobile so it doesn't eat a quarter of the screen.
 */
const CookieConsentBanner = ({ suppressed = false }) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const shown = visible && !suppressed;

  useEffect(() => {
    if (!shown || !ref.current) return undefined;
    const body = document.body;
    const previous = body.style.paddingBottom;
    const apply = () => {
      body.style.paddingBottom = `${ref.current?.offsetHeight || 0}px`;
    };
    apply();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null;
    ro?.observe(ref.current);
    window.addEventListener('resize', apply);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', apply);
      body.style.paddingBottom = previous;
    };
  }, [shown]);

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!shown) return null;

  return (
    <div
      ref={ref}
      className="fixed bottom-0 inset-x-0 z-30 p-2 sm:p-4 pointer-events-none"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="max-w-3xl mx-auto pointer-events-auto rounded-xl sm:rounded-2xl bg-slate-900 text-slate-200 shadow-2xl border border-slate-700 px-3 py-2.5 sm:px-5 sm:py-4 flex flex-row items-center gap-3 sm:gap-4">
        <p className="text-xs sm:text-sm leading-snug sm:leading-relaxed flex-1">
          We use an essential sign-in cookie and browser storage for your cart and wishlist. See our{' '}
          <Link to="/customer/privacy" className="font-bold text-teal-400 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={accept}
          className="shrink-0 px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs sm:text-sm font-extrabold"
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export default CookieConsentBanner;

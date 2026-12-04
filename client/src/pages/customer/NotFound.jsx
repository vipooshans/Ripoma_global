import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Home, Package, LifeBuoy } from 'lucide-react';
import CustomerFooter from '../../components/storefront/CustomerFooter';

/** Customer-facing 404 for unknown storefront URLs (never falls through to the staff login). */
const CustomerNotFound = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center">
          <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
            <Compass size={30} />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Error 404</p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-800">We couldn&rsquo;t find that page</h1>
          <p className="mt-2 text-sm text-slate-500 break-words">
            <span className="font-mono text-slate-600">{location.pathname}</span> doesn&rsquo;t exist or may have moved.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/customer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl transition-colors"
            >
              <Home size={15} /> Back to store
            </Link>
            <Link
              to="/customer/products"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-slate-200 bg-white hover:border-teal-300 text-slate-700 text-sm font-bold rounded-xl transition-colors"
            >
              <Package size={15} /> Browse products
            </Link>
          </div>
          <Link
            to="/customer/help"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-600"
          >
            <LifeBuoy size={13} /> Need help? Contact support
          </Link>
        </div>
      </div>
      <CustomerFooter />
    </div>
  );
};

export default CustomerNotFound;

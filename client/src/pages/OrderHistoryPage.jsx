import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sprout,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchMyOrders } from '../services/orderService';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-leaf border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

function OrderHistoryPage({ apiStatus = 'checking' }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetchMyOrders()
      .then((data) => {
        if (isMounted) setOrders(data.orders || []);
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load orders.');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                Customer Orders
              </p>
              <h1 className="text-3xl font-semibold text-forest mt-1">
                Your Order History
              </h1>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-leaf"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">Loading your orders...</span>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-2.5 text-red-800 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <Sprout className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                No orders placed yet
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Once you place an order from your cart, you can track its
                progress and view receipts here.
              </p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                Explore Shop
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="block bg-white border border-sage/35 rounded-xl p-5 hover:border-leaf/60 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Package className="w-4 h-4 text-leaf" />
                        <span className="font-semibold text-forest">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE[order.orderStatus] ||
                            'bg-cream text-forest border-sage/40'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <p className="text-xs text-ink/65">
                        Placed on{' '}
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        &middot; {order.items?.length || 0} item(s) &middot;{' '}
                        {order.paymentMethod} ({order.paymentStatus})
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="text-lg font-bold text-forest">
                        &#8377;
                        {Number(order.totalAmount).toLocaleString('en-IN')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest">
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5 text-leaf" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default OrderHistoryPage;

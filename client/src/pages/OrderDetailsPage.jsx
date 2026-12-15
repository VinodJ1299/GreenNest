import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Banknote,
  Sprout,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchOrderById, cancelMyOrder } from '../services/orderService';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-leaf border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

function OrderDetailsPage({ apiStatus = 'checking' }) {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrderById(id);
      setOrder(data.order);
    } catch (err) {
      setError(err.response?.data?.message || 'Order not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    if (cancelling) return;
    setCancelling(true);
    setFeedback(null);
    try {
      const data = await cancelMyOrder(id);
      setOrder(data.order);
      setFeedback({
        type: 'success',
        text: data.message || 'Order cancelled and stock restored.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to cancel this order.',
      });
    } finally {
      setCancelling(false);
    }
  };

  const canCancel =
    order &&
    order.orderStatus !== 'Cancelled' &&
    !order.items.some(
      (i) => i.itemStatus === 'Shipped' || i.itemStatus === 'Delivered'
    );

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Order History</span>
          </Link>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading order details...
              </span>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{error}</p>
              <Link
                to="/orders"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                View My Orders
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {feedback && (
                <div
                  role="status"
                  className={`flex items-center gap-2 p-3.5 rounded-md text-sm border ${
                    feedback.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-800'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  {feedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-leaf" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Order Header */}
              <div className="bg-white border border-sage/35 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-semibold text-forest">
                      Order {order.orderNumber}
                    </h1>
                    <span
                      className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${
                        STATUS_BADGE[order.orderStatus] ||
                        'bg-cream text-forest border-sage/40'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-ink/65">
                    Placed on{' '}
                    {new Date(order.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50 disabled:opacity-60 self-start sm:self-auto"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{cancelling ? 'Cancelling...' : 'Cancel Order'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Items */}
                <div className="lg:col-span-8 bg-white border border-sage/35 rounded-xl p-6 space-y-4">
                  <h2 className="text-lg font-semibold text-forest">
                    Ordered Items
                  </h2>
                  <div className="divide-y divide-sage/20">
                    {order.items.map((item, idx) => (
                      <div
                        key={item._id || idx}
                        className="py-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-cream border border-sage/30 shrink-0 flex items-center justify-center">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.productName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Sprout className="w-6 h-6 text-leaf/60" />
                            )}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-semibold text-forest truncate">
                              {item.productName}
                            </p>
                            <p className="text-xs text-ink/65">
                              Qty: {item.quantity} &times; &#8377;
                              {Number(item.unitPrice).toLocaleString('en-IN')}
                            </p>
                            <span
                              className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                STATUS_BADGE[item.itemStatus] ||
                                'bg-cream text-forest border-sage/30'
                              }`}
                            >
                              {item.itemStatus}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm font-bold text-forest shrink-0">
                          &#8377;{Number(item.subtotal).toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery & Payment */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white border border-sage/35 rounded-xl p-6 space-y-3">
                    <div className="flex items-center gap-2 text-forest font-semibold text-sm">
                      <MapPin className="w-4 h-4 text-leaf" />
                      <span>Delivery Address</span>
                    </div>
                    <div className="text-sm text-ink/80 space-y-0.5">
                      <p className="font-semibold text-forest">
                        {order.shippingAddress?.fullName}
                      </p>
                      <p>{order.shippingAddress?.address}</p>
                      <p>
                        {order.shippingAddress?.city},{' '}
                        {order.shippingAddress?.state} -{' '}
                        {order.shippingAddress?.postalCode}
                      </p>
                      <p className="text-xs text-ink/65 pt-1">
                        Phone: {order.shippingAddress?.phone}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-sage/35 rounded-xl p-6 space-y-3">
                    <div className="flex items-center gap-2 text-forest font-semibold text-sm">
                      <Banknote className="w-4 h-4 text-leaf" />
                      <span>Payment &amp; Summary</span>
                    </div>
                    <div className="text-sm space-y-2 pt-1">
                      <div className="flex justify-between text-ink/75">
                        <span>Method</span>
                        <span className="font-medium text-forest">
                          {order.paymentMethod}
                        </span>
                      </div>
                      <div className="flex justify-between text-ink/75">
                        <span>Payment Status</span>
                        <span className="font-medium text-forest">
                          {order.paymentStatus}
                        </span>
                      </div>
                      <div className="flex justify-between text-ink/75">
                        <span>Subtotal</span>
                        <span>
                          &#8377;
                          {Number(order.subtotal).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-ink/75">
                        <span>Delivery</span>
                        <span>
                          {order.deliveryCharge === 0
                            ? 'Free'
                            : `₹${order.deliveryCharge}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-base font-bold text-forest pt-2 border-t border-sage/25">
                        <span>Total</span>
                        <span>
                          &#8377;
                          {Number(order.totalAmount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default OrderDetailsPage;

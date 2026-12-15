import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  Sprout,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function CartPage({ apiStatus = 'checking' }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const {
    cart,
    cartLoading,
    cartError,
    isCustomer,
    refreshCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [actionError, setActionError] = useState('');
  const [busyProductId, setBusyProductId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const navigate = useNavigate();

  const handleQtyChange = async (productId, nextQty) => {
    if (nextQty < 1) return;
    setActionError('');
    setBusyProductId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Could not update item quantity.'
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemove = async (productId) => {
    setActionError('');
    setBusyProductId(productId);
    try {
      await removeItem(productId);
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Could not remove item from cart.'
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClear = async () => {
    setActionError('');
    setClearing(true);
    try {
      await clearCart();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not clear cart.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                GreenNest Cart
              </p>
              <h1 className="text-3xl font-semibold text-forest mt-1">
                Your Shopping Cart
              </h1>
            </div>

            {isCustomer && cart.items.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                disabled={clearing}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{clearing ? 'Clearing...' : 'Clear Cart'}</span>
              </button>
            )}
          </div>

          {authLoading || cartLoading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">Loading your cart...</span>
            </div>
          ) : !isAuthenticated ? (
            <div className="bg-white border border-sage/35 rounded-xl p-10 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                Sign in to view your saved cart
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Customer carts are saved to your GreenNest account in MongoDB so
                your items stay safe across sessions.
              </p>
              <Link
                to="/login"
                className="inline-block px-6 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf transition-colors"
              >
                Sign In
              </Link>
            </div>
          ) : !isCustomer ? (
            <div className="bg-white border border-sage/35 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-9 h-9 text-amber-700 mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                Customer Account Required
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                You are currently signed in as a <strong>{user?.role}</strong>.
                Shopping cart and checkout are available only for customer
                accounts.
              </p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream"
              >
                Browse Shop
              </Link>
            </div>
          ) : cartError ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{cartError}</p>
              <button
                type="button"
                onClick={refreshCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-cream border border-sage/40">
                <Sprout className="w-6 h-6 text-leaf" />
              </div>
              <h2 className="text-xl font-semibold text-forest">
                Your cart is empty
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Explore our nursery plants, seeds, planters, and gardening tools
                to add items to your cart.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf transition-colors"
              >
                <span>Explore Shop</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Cart Items */}
              <div className="lg:col-span-8 space-y-4">
                {actionError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 p-3.5 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{actionError}</span>
                  </div>
                )}

                {cart.items.map((item) => {
                  const isBusy = busyProductId === item.productId;
                  return (
                    <div
                      key={item.productId}
                      className="bg-white border border-sage/35 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <Link
                          to={`/products/${item.productId}`}
                          className="w-20 h-20 rounded-lg overflow-hidden bg-cream border border-sage/30 shrink-0 flex items-center justify-center"
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Sprout className="w-7 h-7 text-leaf/60" />
                          )}
                        </Link>

                        <div className="min-w-0 space-y-1">
                          <Link
                            to={`/products/${item.productId}`}
                            className="text-base font-semibold text-forest hover:text-leaf block truncate"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-ink/60">
                            {item.category} &middot; &#8377;
                            {Number(item.unitPrice).toLocaleString('en-IN')}{' '}
                            each
                          </p>
                          {!item.isAvailable && (
                            <p className="text-xs font-medium text-red-700">
                              Currently unavailable or exceeds stock (
                              {item.stock} left)
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-sage/20">
                        <div className="inline-flex items-center border border-sage/60 rounded-md bg-cream/30">
                          <button
                            type="button"
                            disabled={isBusy || item.quantity <= 1}
                            onClick={() =>
                              handleQtyChange(item.productId, item.quantity - 1)
                            }
                            aria-label={`Decrease ${item.name} quantity`}
                            className="p-2 text-forest hover:bg-cream disabled:opacity-40"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-sm font-semibold text-forest">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy || item.quantity >= item.stock}
                            onClick={() =>
                              handleQtyChange(item.productId, item.quantity + 1)
                            }
                            aria-label={`Increase ${item.name} quantity`}
                            className="p-2 text-forest hover:bg-cream disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right min-w-[5.5rem]">
                          <p className="text-sm font-bold text-forest">
                            &#8377;
                            {Number(item.subtotal).toLocaleString('en-IN')}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemove(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="p-2 rounded-md text-red-700 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <aside className="lg:col-span-4 bg-white border border-sage/35 rounded-xl p-6 space-y-5">
                <h2 className="text-lg font-semibold text-forest">
                  Order Summary
                </h2>

                <div className="space-y-2.5 text-sm border-t border-sage/25 pt-4">
                  <div className="flex justify-between text-ink/75">
                    <span>Items ({cart.totalItems})</span>
                    <span>
                      &#8377;{Number(cart.subtotal).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink/75">
                    <span>Delivery Charge</span>
                    <span>
                      {cart.deliveryCharge === 0
                        ? 'Free'
                        : `₹${cart.deliveryCharge}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-forest pt-3 border-t border-sage/25">
                    <span>Total Amount</span>
                    <span>
                      &#8377;{Number(cart.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-ink/60">
                  Free delivery on orders of &#8377;999 or more. Cash on
                  Delivery (COD) available at checkout.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf transition-colors"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default CartPage;

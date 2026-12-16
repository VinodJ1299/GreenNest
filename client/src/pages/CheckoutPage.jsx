import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Loader2,
  AlertCircle,
  Sprout,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { placeOrder } from '../services/orderService';
import { fetchAddresses } from '../services/addressService';

function CheckoutPage({ apiStatus = 'checking' }) {
  const { user } = useAuth();
  const { cart, cartLoading, refreshCart } = useCart();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: '',
    state: '',
    postalCode: '',
    notes: '',
  });
  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetchAddresses()
      .then((data) => {
        if (!isMounted) return;
        const list = data?.addresses || [];
        setSavedAddresses(list);
        const defaultAddr = list.find((a) => a.isDefault) || list[0];
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr._id);
          setForm((prev) => ({
            ...prev,
            fullName: defaultAddr.fullName,
            phone: defaultAddr.phone,
            address: defaultAddr.landmark
              ? `${defaultAddr.addressLine}, ${defaultAddr.landmark}`
              : defaultAddr.addressLine,
            city: defaultAddr.city,
            state: defaultAddr.state,
            postalCode: defaultAddr.postalCode,
          }));
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.landmark
        ? `${addr.addressLine}, ${addr.landmark}`
        : addr.addressLine,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
    }));
  };

  const handleUseNewAddress = () => {
    setSelectedAddressId('new');
    setForm((prev) => ({
      ...prev,
      fullName: user?.name || '',
      phone: user?.phone || '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
    }));
  };

  useEffect(() => {
    if (user && savedAddresses.length === 0) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address || '',
      }));
    }
  }, [user, savedAddresses.length]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (form.fullName.trim().length < 2) {
      return 'Customer name must be at least 2 characters.';
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) {
      return 'Please enter a valid phone number.';
    }
    if (form.address.trim().length < 5) {
      return 'Please enter a complete delivery address.';
    }
    if (!form.city.trim()) return 'City is required.';
    if (!form.state.trim()) return 'State is required.';
    if (!/^[A-Za-z0-9\-\s]{4,12}$/.test(form.postalCode.trim())) {
      return 'Please enter a valid postal code.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const data = await placeOrder(
        {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          notes: form.notes.trim(),
        },
        idempotencyKey
      );

      await refreshCart();
      navigate(`/orders/${data.order._id}`, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to place your order. Please review your cart and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Cart</span>
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              GreenNest Checkout
            </p>
            <h1 className="text-3xl font-semibold text-forest mt-1">
              Delivery &amp; Order Confirmation
            </h1>
          </div>

          {cartLoading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">Loading checkout...</span>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-10 text-center space-y-4">
              <Sprout className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                Your cart is empty
              </h2>
              <p className="text-sm text-ink/70">
                Add plants or gardening essentials before checking out.
              </p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                Go to Shop
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Shipping Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="lg:col-span-7 bg-white border border-sage/35 rounded-xl p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-forest">
                    Shipping Information
                  </h2>
                  <Link
                    to="/addresses"
                    className="text-xs font-semibold text-forest hover:text-leaf underline underline-offset-4"
                  >
                    Manage Addresses
                  </Link>
                </div>

                {savedAddresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-ink/70">
                      Select a saved address or enter a new one:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr._id}
                          type="button"
                          onClick={() => handleSelectSavedAddress(addr)}
                          className={`p-3 rounded-lg border text-left text-xs transition-colors ${
                            selectedAddressId === addr._id
                              ? 'border-leaf bg-cream/70'
                              : 'border-sage/40 hover:border-forest/40'
                          }`}
                        >
                          <span className="font-semibold text-forest block">
                            {addr.addressType} &middot; {addr.fullName}
                            {addr.isDefault ? ' (Default)' : ''}
                          </span>
                          <span className="text-ink/70 block truncate mt-0.5">
                            {addr.addressLine}, {addr.city}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleUseNewAddress}
                        className={`p-3 rounded-lg border text-left text-xs transition-colors ${
                          selectedAddressId === 'new'
                            ? 'border-leaf bg-cream/70'
                            : 'border-sage/40 hover:border-forest/40'
                        }`}
                      >
                        <span className="font-semibold text-forest block">
                          + Enter a new delivery address
                        </span>
                        <span className="text-ink/60 block mt-0.5">
                          Fill in custom shipping details
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="checkout-name"
                      name="fullName"
                      type="text"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="checkout-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="9876543210"
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Delivery Address *
                    </label>
                    <textarea
                      id="checkout-address"
                      name="address"
                      rows={2}
                      value={form.address}
                      onChange={handleChange}
                      placeholder="House/Flat No., Street, Landmark"
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      City *
                    </label>
                    <input
                      id="checkout-city"
                      name="city"
                      type="text"
                      value={form.city}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-state"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      State *
                    </label>
                    <input
                      id="checkout-state"
                      name="state"
                      type="text"
                      value={form.state}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-postal"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Postal Code *
                    </label>
                    <input
                      id="checkout-postal"
                      name="postalCode"
                      type="text"
                      value={form.postalCode}
                      onChange={handleChange}
                      placeholder="560001"
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Order Notes (optional)
                    </label>
                    <input
                      id="checkout-notes"
                      name="notes"
                      type="text"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Delivery instructions, gate code, preferred timing..."
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="pt-3 border-t border-sage/25 space-y-2">
                  <h3 className="text-sm font-semibold text-forest font-sans">
                    Payment Method
                  </h3>
                  <div className="p-4 rounded-lg bg-cream/60 border border-leaf/40 flex items-center gap-3">
                    <Banknote className="w-5 h-5 text-leaf shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-forest">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-xs text-ink/70">
                        Pay in cash or UPI upon delivery of your plants.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Placing Order...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        Place COD Order (&#8377;
                        {Number(cart.totalAmount).toLocaleString('en-IN')})
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Order Summary */}
              <aside className="lg:col-span-5 bg-white border border-sage/35 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-forest">
                  Order Items ({cart.totalItems})
                </h2>

                <div className="divide-y divide-sage/20 max-h-80 overflow-y-auto pr-1">
                  {cart.items.map((item) => (
                    <div
                      key={item.productId}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-forest truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-ink/60">
                          Qty: {item.quantity} &times; &#8377;
                          {Number(item.unitPrice).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <span className="font-semibold text-forest shrink-0">
                        &#8377;{Number(item.subtotal).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-sm pt-3 border-t border-sage/25">
                  <div className="flex justify-between text-ink/75">
                    <span>Subtotal</span>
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
                  <div className="flex justify-between text-base font-bold text-forest pt-2 border-t border-sage/25">
                    <span>Final Amount</span>
                    <span>
                      &#8377;{Number(cart.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default CheckoutPage;

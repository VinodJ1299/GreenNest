import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Star,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import {
  fetchAddresses,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from '../services/addressService';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  addressLine: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  addressType: 'Home',
  isDefault: false,
};

function AddressManagementPage({ apiStatus = 'checking' }) {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadAddresses = useCallback(async () => {
    try {
      const data = await fetchAddresses();
      setAddresses(data.addresses || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to load saved addresses.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const openNewForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      fullName: user?.name || '',
      phone: user?.phone || '',
    });
    setShowForm(true);
    setFeedback(null);
  };

  const openEditForm = (addr) => {
    setEditingId(addr._id);
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      addressType: addr.addressType || 'Home',
      isDefault: Boolean(addr.isDefault),
    });
    setShowForm(true);
    setFeedback(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (form.fullName.trim().length < 2) {
      setFeedback({
        type: 'error',
        text: 'Full name must be at least 2 characters.',
      });
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) {
      setFeedback({
        type: 'error',
        text: 'Please provide a valid phone number.',
      });
      return;
    }
    if (form.addressLine.trim().length < 5) {
      setFeedback({
        type: 'error',
        text: 'Address line must be at least 5 characters.',
      });
      return;
    }
    if (!form.city.trim() || !form.state.trim()) {
      setFeedback({ type: 'error', text: 'City and State are required.' });
      return;
    }
    if (!/^[A-Za-z0-9\-\s]{4,12}$/.test(form.postalCode.trim())) {
      setFeedback({
        type: 'error',
        text: 'Please enter a valid postal code.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        addressLine: form.addressLine.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
      };

      if (editingId) {
        await updateAddress(editingId, payload);
        setFeedback({ type: 'success', text: 'Address updated.' });
      } else {
        await createAddress(payload);
        setFeedback({ type: 'success', text: 'Address saved.' });
      }

      setShowForm(false);
      setEditingId(null);
      await loadAddresses();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to save address.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    setFeedback(null);
    try {
      await setDefaultAddress(id);
      setFeedback({ type: 'success', text: 'Default address updated.' });
      await loadAddresses();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to set default address.',
      });
    }
  };

  const handleDelete = async (id) => {
    setFeedback(null);
    try {
      await deleteAddress(id);
      setFeedback({ type: 'success', text: 'Address deleted.' });
      await loadAddresses();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to delete address.',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/dashboard/customer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Customer Dashboard</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                Delivery Book
              </p>
              <h1 className="text-3xl font-semibold text-forest mt-1">
                Saved Delivery Addresses
              </h1>
            </div>

            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Address</span>
            </button>
          </div>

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

          {showForm && (
            <div className="bg-white border border-sage/40 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-forest">
                  {editingId ? 'Edit Address' : 'Add Delivery Address'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs text-ink/60 hover:text-forest"
                >
                  Close
                </button>
              </div>

              <form
                onSubmit={handleSave}
                noValidate
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Address Line *
                  </label>
                  <input
                    type="text"
                    value={form.addressLine}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, addressLine: e.target.value }))
                    }
                    placeholder="Flat / House No., Building, Street"
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Landmark (optional)
                  </label>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, landmark: e.target.value }))
                    }
                    placeholder="Near Central Park"
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Address Type
                  </label>
                  <select
                    value={form.addressType}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, addressType: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, city: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, state: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, postalCode: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 text-sm text-forest cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isDefault}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, isDefault: e.target.checked }))
                      }
                      className="rounded border-sage text-forest"
                    />
                    <span>Set as default delivery address</span>
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingId ? 'Update Address' : 'Save Address'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">Loading addresses...</span>
            </div>
          ) : addresses.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <MapPin className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                No saved addresses yet
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Save your home or work delivery addresses for faster checkout.
              </p>
              <button
                type="button"
                onClick={openNewForm}
                className="px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                Add First Address
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {addresses.map((addr) => (
                <article
                  key={addr._id}
                  className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                    addr.isDefault ? 'border-leaf' : 'border-sage/35'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-cream border border-sage/40 text-xs font-semibold text-forest">
                        {addr.addressType}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-leaf">
                          <Star className="w-3.5 h-3.5 fill-leaf" />
                          <span>Default</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-forest pt-1">
                      {addr.fullName}
                    </h3>
                    <p className="text-sm text-ink/80">
                      {addr.addressLine}
                      {addr.landmark ? `, ${addr.landmark}` : ''}
                    </p>
                    <p className="text-sm text-ink/80">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="text-xs text-ink/60">Phone: {addr.phone}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-sage/20">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr._id)}
                        className="text-xs font-semibold text-forest hover:text-leaf underline underline-offset-4"
                      >
                        Set as Default
                      </button>
                    ) : (
                      <span className="text-xs text-ink/50">
                        Primary checkout address
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(addr)}
                        aria-label="Edit address"
                        className="p-1.5 rounded-md border border-sage/50 text-forest hover:bg-cream"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(addr._id)}
                        aria-label="Delete address"
                        className="p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default AddressManagementPage;

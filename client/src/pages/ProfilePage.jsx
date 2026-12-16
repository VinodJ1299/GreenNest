import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import {
  fetchCustomerDashboard,
  updateCustomerProfile,
} from '../services/dashboardService';

function ProfilePage({ apiStatus = 'checking' }) {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let isMounted = true;
    fetchCustomerDashboard()
      .then((data) => {
        if (!isMounted) return;
        if (data?.user) {
          setForm({
            name: data.user.name || '',
            phone: data.user.phone || '',
            address: data.user.address || '',
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (form.name.trim().length < 2) {
      setFeedback({
        type: 'error',
        text: 'Full name must be at least 2 characters.',
      });
      return;
    }

    if (
      form.phone.trim() &&
      !/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())
    ) {
      setFeedback({
        type: 'error',
        text: 'Please provide a valid phone number.',
      });
      return;
    }

    setSaving(true);
    try {
      const data = await updateCustomerProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
      await refreshUser();
      setFeedback({
        type: 'success',
        text: data?.message || 'Profile updated successfully.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/dashboard/customer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Customer Dashboard</span>
          </Link>

          <div className="bg-white border border-sage/35 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                Customer Account
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold text-forest mt-1">
                My Profile
              </h1>
              <p className="text-sm text-ink/70 mt-1">
                Update your personal contact details and default garden address.
              </p>
            </div>

            {loading ? (
              <div className="py-10 flex items-center justify-center gap-3 text-forest">
                <Loader2 className="w-5 h-5 animate-spin text-leaf" />
                <span className="text-sm">Loading profile...</span>
              </div>
            ) : (
              <>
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

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Registered Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="profile-email"
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/40 bg-cream/60 text-sm text-ink/60 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="profile-name"
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, name: e.target.value }))
                        }
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="profile-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        placeholder="9876543210"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-address"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Primary Address
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-ink/45 absolute left-3.5 top-3" />
                      <textarea
                        id="profile-address"
                        rows={3}
                        value={form.address}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, address: e.target.value }))
                        }
                        placeholder="Enter your primary delivery or garden address"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
                    >
                      {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Save Profile</span>
                    </button>

                    <div className="flex gap-4 text-xs font-semibold text-forest">
                      <Link
                        to="/addresses"
                        className="hover:text-leaf underline underline-offset-4"
                      >
                        Manage Saved Addresses
                      </Link>
                      <Link
                        to="/account-settings"
                        className="hover:text-leaf underline underline-offset-4"
                      >
                        Security Settings
                      </Link>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default ProfilePage;

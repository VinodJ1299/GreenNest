import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { changePassword } from '../services/authService';

function AccountSettingsPage({ apiStatus = 'checking' }) {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!form.currentPassword) {
      setFeedback({
        type: 'error',
        text: 'Please enter your current password.',
      });
      return;
    }
    if (form.newPassword.length < 8) {
      setFeedback({
        type: 'error',
        text: 'New password must be at least 8 characters long.',
      });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setFeedback({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const data = await changePassword(form);
      setFeedback({
        type: 'success',
        text: data?.message || 'Password updated successfully.',
      });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update password.',
      });
    } finally {
      setSubmitting(false);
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
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-cream border border-sage/40 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-leaf" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Account Security
                </p>
                <h1 className="text-2xl sm:text-3xl font-semibold text-forest mt-0.5">
                  Change Password
                </h1>
                <p className="text-sm text-ink/70 mt-1">
                  Update your password to keep your GreenNest account secure.
                </p>
              </div>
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

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="current-password"
                  className="block text-xs font-semibold text-forest mb-1.5"
                >
                  Current Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="current-password"
                    type={showCurrent ? 'text' : 'password'}
                    value={form.currentPassword}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        currentPassword: e.target.value,
                      }))
                    }
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label="Toggle current password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-forest"
                  >
                    {showCurrent ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold text-forest mb-1.5"
                >
                  New Password * (min 8 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="new-password"
                    type={showNew ? 'text' : 'password'}
                    value={form.newPassword}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label="Toggle new password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-forest"
                  >
                    {showNew ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="block text-xs font-semibold text-forest mb-1.5"
                >
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="confirm-new-password"
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        confirmPassword: e.target.value,
                      }))
                    }
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-forest"
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Update Password</span>
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default AccountSettingsPage;

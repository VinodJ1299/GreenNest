import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForUser } from '../routes/ProtectedRoute';

function RegisterPage({ cartCount = 0, apiStatus = 'checking' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validateForm = () => {
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (trimmedName.length < 2) {
      return 'Full name must be at least 2 characters long.';
    }
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (trimmedPhone && !/^[0-9+\-\s()]{7,20}$/.test(trimmedPhone)) {
      return 'Please enter a valid phone number.';
    }
    if (formData.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (formData.password !== formData.confirmPassword) {
      return 'Passwords do not match.';
    }
    if (!formData.acceptTerms) {
      return 'Please accept the Terms and Privacy Policy to continue.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const data = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });
      setSuccess(data?.message || 'Account created! Redirecting...');
      const targetPath = getDashboardPathForUser(data?.user);
      setTimeout(() => {
        navigate(targetPath);
      }, 700);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to create account right now. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar cartCount={cartCount} />

      <main className="flex-1 bg-cream/60 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md bg-white border border-sage/40 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="text-center space-y-2 mb-7">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-forest text-white">
              <Sprout className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-forest">
              Create Your Account
            </h1>
            <p className="text-sm text-ink/70">
              Join GreenNest to shop nursery plants and book gardening care.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3.5 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-leaf" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-sm font-medium text-forest mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Vinod Kumar"
                  autoComplete="name"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-medium text-forest mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-phone"
                className="block text-sm font-medium text-forest mb-1.5"
              >
                Phone Number <span className="text-ink/50 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  autoComplete="tel"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-forest mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-forest"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-forest"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-sm font-medium text-forest mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-forest"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/55 hover:text-forest"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-ink/80 cursor-pointer pt-1">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                className="mt-1 rounded border-sage text-forest focus:ring-forest"
              />
              <span>
                I agree to the GreenNest Terms of Service and Privacy Policy.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink/75">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-forest hover:text-leaf underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default RegisterPage;

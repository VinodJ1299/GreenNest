import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Mail,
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

function LoginPage({ cartCount = 0, apiStatus = 'checking' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Please enter your password.';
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
      const data = await login({
        email: email.trim(),
        password,
      });
      setSuccess(data?.message || 'Login successful! Redirecting...');
      const targetPath = getDashboardPathForUser(data?.user);
      setTimeout(() => {
        navigate(targetPath);
      }, 600);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in right now. Please try again.';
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
              Welcome Back
            </h1>
            <p className="text-sm text-ink/70">
              Sign in to your GreenNest account to manage plants and services.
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
                htmlFor="login-email"
                className="block text-sm font-medium text-forest mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-forest"
                >
                  Password
                </label>
                <span className="text-xs text-ink/55">
                  Password recovery coming soon
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink/75">
            New to GreenNest?{' '}
            <Link
              to="/register"
              className="font-semibold text-forest hover:text-leaf underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default LoginPage;

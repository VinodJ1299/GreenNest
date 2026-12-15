import { Link } from 'react-router-dom';
import { ShieldAlert, Clock, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForUser } from '../routes/ProtectedRoute';

function AccessDeniedPage({ reason = 'unauthorized', apiStatus = 'checking' }) {
  const { user, isAuthenticated } = useAuth();
  const isPending = reason === 'pending_approval';
  const ownDashboard = isAuthenticated ? getDashboardPathForUser(user) : '/';

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/60 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-sage/40 rounded-xl p-8 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-cream border border-sage/40 text-forest">
            {isPending ? (
              <Clock className="w-6 h-6 text-amber-700" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-red-700" />
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-forest">
            {isPending ? 'Account Pending Admin Approval' : 'Access Denied'}
          </h1>

          <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
            {isPending
              ? `Your ${user?.role} account is currently awaiting administrator approval. You will be able to access your dashboard once an administrator reviews and approves your account.`
              : 'You do not have permission to view this dashboard or page.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!isPending && isAuthenticated && user?.isApproved && (
              <Link
                to={ownDashboard}
                className="px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
              >
                Go to My Dashboard
              </Link>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Homepage</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default AccessDeniedPage;

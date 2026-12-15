import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sprout,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchMyBookings } from '../services/bookingService';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Completed: 'bg-emerald-50 text-leaf border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-slate-100 text-ink/70 border-sage/40',
};

function MyBookingsPage({ apiStatus = 'checking' }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetchMyBookings()
      .then((data) => {
        if (isMounted) setBookings(data.bookings || []);
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load bookings.');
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
                Gardening Appointments
              </p>
              <h1 className="text-3xl font-semibold text-forest mt-1">
                My Service Bookings
              </h1>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-leaf"
            >
              <span>Browse Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading your bookings...
              </span>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-2.5 text-red-800 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <Sprout className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                No gardening bookings yet
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Schedule a verified gardener for home garden setup, lawn care,
                or seasonal pruning.
              </p>
              <Link
                to="/services"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                Explore Services
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <Link
                  key={b._id}
                  to={`/my-bookings/${b._id}`}
                  className="block bg-white border border-sage/35 rounded-xl p-5 hover:border-leaf/60 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-leaf" />
                        <span className="font-semibold text-forest">
                          {b.serviceName}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE[b.bookingStatus] ||
                            'bg-cream text-forest border-sage/40'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                      </div>
                      <p className="text-xs text-ink/65">
                        {b.bookingNumber} &middot; {b.scheduledDate} at{' '}
                        {b.scheduledTime} &middot; Gardener:{' '}
                        {b.gardener?.name || 'Assigned Gardener'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="text-lg font-bold text-forest">
                        &#8377;{Number(b.price).toLocaleString('en-IN')}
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

export default MyBookingsPage;

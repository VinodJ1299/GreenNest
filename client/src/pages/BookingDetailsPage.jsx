import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Banknote,
  UserCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchBookingById, cancelMyBooking } from '../services/bookingService';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Completed: 'bg-emerald-50 text-leaf border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-slate-100 text-ink/70 border-sage/40',
};

function BookingDetailsPage({ apiStatus = 'checking' }) {
  const { id } = useParams();
  const location = useLocation();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState(() =>
    location.state?.justBooked
      ? {
          type: 'success',
          text: 'Booking request submitted! Your gardener will review and confirm shortly.',
        }
      : null
  );

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBookingById(id);
      setBooking(data.booking);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handleCancel = async () => {
    if (cancelling) return;
    setCancelling(true);
    setFeedback(null);
    try {
      const data = await cancelMyBooking(id);
      setBooking(data.booking);
      setFeedback({
        type: 'success',
        text: data.message || 'Booking cancelled.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to cancel booking.',
      });
    } finally {
      setCancelling(false);
    }
  };

  const canCancel =
    booking &&
    (booking.bookingStatus === 'Pending' ||
      booking.bookingStatus === 'Confirmed');

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Bookings</span>
          </Link>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading booking details...
              </span>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{error}</p>
              <Link
                to="/my-bookings"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                View My Bookings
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

              <div className="bg-white border border-sage/35 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-semibold text-forest">
                      Booking {booking.bookingNumber}
                    </h1>
                    <span
                      className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${
                        STATUS_BADGE[booking.bookingStatus] ||
                        'bg-cream text-forest border-sage/40'
                      }`}
                    >
                      {booking.bookingStatus}
                    </span>
                  </div>
                  <p className="text-xs text-ink/65">
                    Requested on{' '}
                    {new Date(booking.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50 disabled:opacity-60 self-start sm:self-auto"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>
                      {cancelling ? 'Cancelling...' : 'Cancel Booking'}
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-sage/35 rounded-xl p-6 space-y-3">
                  <h2 className="text-lg font-semibold text-forest">
                    Service &amp; Schedule
                  </h2>
                  <div className="space-y-2 text-sm text-ink/80">
                    <p className="font-semibold text-forest text-base">
                      {booking.serviceName}
                    </p>
                    <p className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-leaf" />
                      <span>
                        Gardener: {booking.gardener?.name || 'Assigned Gardener'}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-leaf" />
                      <span>Date: {booking.scheduledDate}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-leaf" />
                      <span>
                        Time: {booking.scheduledTime} ({booking.duration})
                      </span>
                    </p>
                    {booking.notes && (
                      <p className="text-xs text-ink/70 pt-2 border-t border-sage/20">
                        Notes: {booking.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-sage/35 rounded-xl p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-sm text-forest">
                      <MapPin className="w-4 h-4 text-leaf" />
                      <span>Service Location</span>
                    </div>
                    <p className="text-sm text-ink/80">
                      {booking.address}, {booking.city} - {booking.postalCode}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-sage/25 text-sm">
                    <div className="flex items-center gap-2 font-semibold text-forest">
                      <Banknote className="w-4 h-4 text-leaf" />
                      <span>Payment</span>
                    </div>
                    <div className="flex justify-between text-ink/75">
                      <span>Method</span>
                      <span className="font-medium text-forest">
                        {booking.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between text-ink/75">
                      <span>Payment Status</span>
                      <span className="font-medium text-forest">
                        {booking.paymentStatus}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-forest pt-2 border-t border-sage/25">
                      <span>Service Fee</span>
                      <span>
                        &#8377;{Number(booking.price).toLocaleString('en-IN')}
                      </span>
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

export default BookingDetailsPage;

import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  UserCheck,
  Banknote,
  Loader2,
  AlertCircle,
  Sprout,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { fetchServiceById } from '../services/serviceService';
import { createBooking } from '../services/bookingService';
import {
  fetchServiceReviews,
  checkReviewEligibility,
  submitServiceReview,
} from '../services/reviewService';
import RatingSummary from '../components/reviews/RatingSummary';
import ReviewList from '../components/reviews/ReviewList';
import ReviewForm from '../components/reviews/ReviewForm';

const TIME_SLOTS = ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'];

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

function BookingPage({ apiStatus = 'checking' }) {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    scheduledDate: getTodayDateString(),
    scheduledTime: TIME_SLOTS[0],
    address: user?.address || '',
    city: '',
    postalCode: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [eligibility, setEligibility] = useState({ eligible: false, eligibleBookingId: null });

  const loadReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsError('');
    try {
      const data = await fetchServiceReviews(id);
      setReviews(data.reviews || []);
      setReviewSummary(data.summary || null);
    } catch (err) {
      setReviewsError(
        err.response?.data?.message || 'Unable to load service reviews.'
      );
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    let isMounted = true;
    if (!user || user.role !== 'customer') {
      setEligibility({ eligible: false, eligibleBookingId: null });
      return;
    }
    checkReviewEligibility('service', id)
      .then((data) => {
        if (isMounted) {
          setEligibility({
            eligible: Boolean(data.eligible),
            eligibleBookingId: data.eligibleBookingId || null,
          });
        }
      })
      .catch(() => {
        if (isMounted) setEligibility({ eligible: false, eligibleBookingId: null });
      });
    return () => {
      isMounted = false;
    };
  }, [id, user]);

  const handleSubmitReview = async ({ rating, title, comment }) => {
    await submitServiceReview({
      serviceId: id,
      bookingId: eligibility.eligibleBookingId,
      rating,
      title,
      comment,
    });
    setEligibility({ eligible: false, eligibleBookingId: null });
    await loadReviews();
  };

  useEffect(() => {
    let isMounted = true;
    fetchServiceById(id)
      .then((data) => {
        if (isMounted) setService(data.service);
      })
      .catch((err) => {
        if (isMounted) {
          setLoadError(
            err.response?.data?.message || 'Gardening service not found.'
          );
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (user?.address && !form.address) {
      setForm((prev) => ({ ...prev, address: user.address }));
    }
  }, [user, form.address]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');

    if (!form.scheduledDate) {
      setSubmitError('Please select a service date.');
      return;
    }
    if (form.address.trim().length < 5) {
      setSubmitError('Please enter a complete service address.');
      return;
    }
    if (!form.city.trim()) {
      setSubmitError('City is required.');
      return;
    }
    if (!/^[A-Za-z0-9\-\s]{4,12}$/.test(form.postalCode.trim())) {
      setSubmitError('Please enter a valid postal code.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await createBooking({
        serviceId: id,
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
        address: form.address.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        notes: form.notes.trim(),
      });

      navigate(`/my-bookings/${data.booking._id}`, {
        replace: true,
        state: { justBooked: true },
      });
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          'Unable to submit booking. Please check the selected slot and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isUnavailable = service && service.gardenerAvailable === false;

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Services</span>
          </Link>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading service details...
              </span>
            </div>
          ) : loadError ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{loadError}</p>
              <Link
                to="/services"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                Browse Services
              </Link>
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Booking Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="lg:col-span-7 bg-white border border-sage/35 rounded-xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                    Schedule Visit
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-semibold text-forest mt-1">
                    Book Gardening Service
                  </h1>
                </div>

                {isUnavailable && (
                  <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                    This gardener is currently marked as unavailable for new
                    bookings.
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Service Date *
                    </label>
                    <input
                      id="booking-date"
                      name="scheduledDate"
                      type="date"
                      min={getTodayDateString()}
                      value={form.scheduledDate}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-time"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Available Time Slot *
                    </label>
                    <select
                      id="booking-time"
                      name="scheduledTime"
                      value={form.scheduledTime}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-address"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Service Address *
                    </label>
                    <textarea
                      id="booking-address"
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
                      htmlFor="booking-city"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      City *
                    </label>
                    <input
                      id="booking-city"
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
                      htmlFor="booking-postal"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Postal Code *
                    </label>
                    <input
                      id="booking-postal"
                      name="postalCode"
                      type="text"
                      value={form.postalCode}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Garden Notes (optional)
                    </label>
                    <input
                      id="booking-notes"
                      name="notes"
                      type="text"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Balcony size, specific plants, gate instructions..."
                      className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-cream/60 border border-leaf/40 flex items-center gap-3">
                  <Banknote className="w-5 h-5 text-leaf shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-forest">
                      Cash on Service
                    </p>
                    <p className="text-xs text-ink/70">
                      Pay directly after the gardening visit is completed.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || isUnavailable}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-55 disabled:cursor-not-allowed transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      <span>Confirm Service Booking</span>
                    </>
                  )}
                </button>
              </form>

              {/* Service Summary */}
              <aside className="lg:col-span-5 bg-white border border-sage/35 rounded-xl p-6 space-y-4">
                <div className="aspect-[16/10] rounded-lg overflow-hidden bg-cream border border-sage/30 flex items-center justify-center">
                  {service.imageUrl ? (
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Sprout className="w-10 h-10 text-leaf/60" />
                  )}
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-leaf">
                    {service.category}
                  </span>
                  <h2 className="text-xl font-semibold text-forest">
                    {service.name}
                  </h2>
                  <p className="text-sm text-ink/75">{service.description}</p>
                </div>

                <div className="space-y-2 text-sm pt-3 border-t border-sage/25">
                  <div className="flex items-center justify-between text-ink/75">
                    <span className="inline-flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-leaf" />
                      <span>Gardener</span>
                    </span>
                    <span className="font-semibold text-forest">
                      {service.gardenerName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-ink/75">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-leaf" />
                      <span>Duration</span>
                    </span>
                    <span className="font-medium text-forest">
                      {service.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-base font-bold text-forest pt-2 border-t border-sage/25">
                    <span>Service Fee</span>
                    <span>
                      &#8377;{Number(service.price).toLocaleString('en-IN')}{' '}
                      <span className="text-xs font-normal text-ink/60">
                        ({service.pricingType})
                      </span>
                    </span>
                  </div>
                </div>
              </aside>
            </div>

            {/* Verified Service Reviews */}
            <section className="mt-10 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-forest">
                  Customer Reviews &amp; Ratings
                </h2>
                <p className="text-sm text-ink/70 mt-1">
                  Verified feedback from customers who completed this gardening service.
                </p>
              </div>

              {reviewsLoading ? (
                <div className="bg-white border border-sage/35 rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-ink/70">
                  <Loader2 className="w-4 h-4 animate-spin text-forest" />
                  <span>Loading reviews...</span>
                </div>
              ) : reviewsError ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700">
                  {reviewsError}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-5">
                    <RatingSummary summary={reviewSummary} />
                    {eligibility.eligible && (
                      <ReviewForm
                        onSubmit={handleSubmitReview}
                        submitLabel="Submit Service Review"
                      />
                    )}
                  </div>
                  <div className="lg:col-span-8">
                    <ReviewList reviews={reviews} typeLabel="Service" />
                  </div>
                </div>
              )}
            </section>
            </>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default BookingPage;

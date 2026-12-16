import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Edit3,
  Trash2,
  Loader2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StarRating from '../components/reviews/StarRating';
import ReviewForm from '../components/reviews/ReviewForm';
import {
  fetchMyReviews,
  updateMyReview,
  deleteMyReview,
} from '../services/reviewService';

function MyReviewsPage({ apiStatus = 'checking' }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyReviews();
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleUpdate = async (id, payload) => {
    await updateMyReview(id, payload);
    setEditingId(null);
    await loadReviews();
  };

  const handleDelete = async (id) => {
    await deleteMyReview(id);
    setConfirmDeleteId(null);
    await loadReviews();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/dashboard/customer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Customer Dashboard</span>
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              Customer Feedback
            </p>
            <h1 className="text-3xl font-semibold text-forest mt-1">
              My Reviews
            </h1>
          </div>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">Loading your reviews...</span>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-2 text-red-800 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <Star className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                You haven&apos;t written any reviews yet
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                After your product orders are delivered or gardening bookings
                are completed, you can share your verified feedback.
              </p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => {
                const targetName =
                  rev.reviewType === 'product'
                    ? rev.product?.name || 'Product'
                    : rev.gardeningService?.name || 'Gardening Service';

                return (
                  <article
                    key={rev._id}
                    className="bg-white border border-sage/35 rounded-xl p-5 space-y-3"
                  >
                    {editingId === rev._id ? (
                      <ReviewForm
                        initialValues={{
                          rating: rev.rating,
                          title: rev.title,
                          comment: rev.comment,
                        }}
                        submitLabel="Update Review"
                        onSubmit={(payload) => handleUpdate(rev._id, payload)}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold uppercase tracking-wide text-leaf">
                                {rev.reviewType === 'product'
                                  ? 'Product'
                                  : 'Gardening Service'}
                              </span>
                              <span className="text-xs text-ink/50">&middot;</span>
                              <span className="text-sm font-semibold text-forest">
                                {targetName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  rev.isPublished
                                    ? 'bg-emerald-50 text-leaf border border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {rev.isPublished ? 'Published' : 'Unpublished'}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <StarRating value={rev.rating} size="sm" />
                              <span className="text-sm font-semibold text-forest">
                                {rev.title}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(rev._id)}
                              aria-label="Edit review"
                              className="p-1.5 rounded-md border border-sage/50 text-forest hover:bg-cream"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {confirmDeleteId === rev._id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(rev._id)}
                                  className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-medium"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded border border-sage/60 text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rev._id)}
                                aria-label="Delete review"
                                className="p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-ink/80 leading-relaxed">
                          {rev.comment}
                        </p>

                        {!rev.isPublished && rev.moderationNote && (
                          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-1.5">
                            Moderation note: {rev.moderationNote}
                          </p>
                        )}
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default MyReviewsPage;

import { useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import StarRating from './StarRating';

function ReviewForm({
  onSubmit,
  initialValues = { rating: 5, title: '', comment: '' },
  submitLabel = 'Submit Review',
  onCancel,
}) {
  const [rating, setRating] = useState(initialValues.rating || 5);
  const [title, setTitle] = useState(initialValues.title || '');
  const [comment, setComment] = useState(initialValues.comment || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (rating < 1 || rating > 5) {
      setError('Please select a rating between 1 and 5 stars.');
      return;
    }
    if (title.trim().length < 2) {
      setError('Review title must be at least 2 characters.');
      return;
    }
    if (comment.trim().length < 5) {
      setError('Review comment must be at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      setSuccess('Review saved successfully.');
      if (!initialValues.title) {
        setRating(5);
        setTitle('');
        setComment('');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to submit review right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-cream/50 border border-sage/40 rounded-xl p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-forest">Write a Review</h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-ink/60 hover:text-forest"
          >
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-leaf" />
          <span>{success}</span>
        </div>
      )}

      <div>
        <span className="block text-xs font-semibold text-forest mb-1.5">
          Your Rating *
        </span>
        <StarRating
          value={rating}
          interactive
          onChange={setRating}
          size="lg"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-forest mb-1">
          Review Title *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience"
          required
          className="w-full px-3.5 py-2 rounded-md border border-sage/60 bg-white text-sm focus:outline-none focus:border-forest"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-forest mb-1">
          Your Feedback *
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share how the plant arrived or how the gardening service went..."
          required
          className="w-full px-3.5 py-2 rounded-md border border-sage/60 bg-white text-sm focus:outline-none focus:border-forest"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{submitLabel}</span>
      </button>
    </form>
  );
}

export default ReviewForm;

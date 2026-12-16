import { BadgeCheck, MessageSquare } from 'lucide-react';
import StarRating from './StarRating';

function ReviewList({ reviews = [], typeLabel = 'Purchase' }) {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="bg-white border border-sage/35 rounded-xl p-8 text-center space-y-2">
        <MessageSquare className="w-6 h-6 text-leaf mx-auto" />
        <p className="text-sm font-semibold text-forest">No reviews yet</p>
        <p className="text-xs text-ink/65">
          Reviews from customers with completed {typeLabel.toLowerCase()}s will
          appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <article
          key={review._id}
          className="bg-white border border-sage/35 rounded-xl p-5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <StarRating value={review.rating} size="sm" />
              <span className="text-sm font-semibold text-forest">
                {review.title}
              </span>
            </div>

            {review.isVerifiedPurchase && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-leaf">
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>Verified {typeLabel}</span>
              </span>
            )}
          </div>

          <p className="text-sm text-ink/80 leading-relaxed">
            {review.comment}
          </p>

          <p className="text-xs text-ink/55 pt-1">
            By {review.customer?.name || 'GreenNest Customer'} &middot;{' '}
            {new Date(review.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </article>
      ))}
    </div>
  );
}

export default ReviewList;

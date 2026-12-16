import { Star } from 'lucide-react';

function StarRating({
  value = 0,
  interactive = false,
  onChange,
  size = 'md',
}) {
  const sizeClass =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';

  return (
    <div
      className="inline-flex items-center gap-1"
      role={interactive ? 'radiogroup' : undefined}
      aria-label={interactive ? 'Select star rating' : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!interactive) {
          return (
            <Star
              key={star}
              className={`${sizeClass} ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-sage/60'
              }`}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            className="p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-leaf"
          >
            <Star
              className={`${sizeClass} transition-colors ${
                star <= value
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-sage hover:text-amber-400'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export default StarRating;

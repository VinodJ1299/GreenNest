import StarRating from './StarRating';

function RatingSummary({ summary }) {
  const average = summary?.averageRating || 0;
  const total = summary?.totalReviews || 0;
  const distribution = summary?.distribution || {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  return (
    <div className="bg-cream/60 border border-sage/35 rounded-xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
      <div className="sm:col-span-4 text-center sm:border-r sm:border-sage/30 sm:pr-6 space-y-1.5">
        <p className="text-4xl font-bold text-forest">
          {total > 0 ? average.toFixed(1) : '—'}
        </p>
        <StarRating value={average} size="md" />
        <p className="text-xs text-ink/65">
          {total === 0
            ? 'No verified reviews yet'
            : `Based on ${total} verified review${total === 1 ? '' : 's'}`}
        </p>
      </div>

      <div className="sm:col-span-8 space-y-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star] || 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <div key={star} className="flex items-center gap-3 text-xs">
              <span className="w-10 font-semibold text-forest">
                {star} star
              </span>
              <div className="flex-1 h-2 rounded-full bg-white border border-sage/30 overflow-hidden">
                <div
                  className="h-full bg-leaf rounded-full transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-8 text-right text-ink/65">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RatingSummary;

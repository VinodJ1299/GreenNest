import { Quote } from 'lucide-react';
import { SAMPLE_TESTIMONIALS } from '../data/testimonials';

function Testimonials() {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
            Illustrative Sample Reviews
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
            Stories from Plant Lovers
          </h2>
          <p className="text-sm text-ink/65 mt-2">
            Sample feedback shown for storefront layout preview.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((review) => (
            <blockquote
              key={review.id}
              className="p-6 bg-cream/55 border border-sage/35 rounded-xl flex flex-col justify-between gap-5"
            >
              <div>
                <Quote className="w-6 h-6 text-sage mb-3" />
                <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <footer className="pt-4 border-t border-sage/25">
                <p className="text-sm font-semibold text-forest">
                  {review.author}
                </p>
                <p className="text-xs text-ink/65 mt-0.5">
                  {review.location} &middot; {review.context}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;


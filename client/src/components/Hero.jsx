import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';

function Hero() {
  return (
    <section className="bg-cream border-b border-sage/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-sage/50 text-forest text-xs font-semibold tracking-wide uppercase">
              <Leaf className="w-3.5 h-3.5 text-leaf" />
              <span>Grow Naturally. Live Beautifully.</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight text-forest leading-[1.12]">
              Bring Nature Closer to Your Home
            </h1>

            <p className="text-base sm:text-lg text-ink/80 leading-relaxed max-w-xl">
              Discover beautiful plants, premium gardening essentials and
              trusted gardening professionals, all in one place.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf transition-colors"
              >
                <span>Explore Plants</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-white border border-forest/30 text-forest text-sm font-semibold hover:border-forest hover:bg-forest/5 transition-colors"
              >
                <span>Book a Gardener</span>
              </Link>
            </div>
          </div>

          {/* Botanical Photography Column */}
          <div className="lg:col-span-6 animate-fade-up-delay">
            <div className="relative">
              <div className="overflow-hidden rounded-xl border border-sage/40 bg-white shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=1200&q=85"
                  alt="Sunlit botanical indoor conservatory with lush green potted plants"
                  className="w-full h-[320px] sm:h-[420px] lg:h-[480px] object-cover"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-5 -left-5 bg-white border border-sage/40 rounded-lg px-5 py-3.5 shadow-sm max-w-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-leaf">
                  Curated Nursery &amp; Care
                </p>
                <p className="text-sm text-forest font-medium mt-0.5">
                  Healthy nursery-grown plants paired with seasonal garden care.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;


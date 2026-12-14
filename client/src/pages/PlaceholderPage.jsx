import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Sprout } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { SAMPLE_PRODUCTS } from '../data/products';

function PlaceholderPage({
  title,
  description,
  cartCount = 0,
  apiStatus = 'checking',
  isProductDetail = false,
}) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const categoryFilter = searchParams.get('category');
  const searchQuery = searchParams.get('q');
  const serviceParam = searchParams.get('service');

  const sampleProduct = isProductDetail
    ? SAMPLE_PRODUCTS.find((item) => item.id === id)
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar cartCount={cartCount} />

      <main className="flex-1 bg-cream/50 flex items-center justify-center px-4 py-16 sm:py-24">
        <div className="max-w-2xl w-full bg-white border border-sage/40 rounded-xl p-8 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-cream border border-sage/40 text-forest">
            <Sprout className="w-6 h-6 text-leaf" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
            GreenNest &middot; Upcoming Module
          </p>

          <h1 className="text-3xl sm:text-4xl font-semibold text-forest">
            {sampleProduct ? sampleProduct.name : title}
          </h1>

          {sampleProduct ? (
            <div className="space-y-4 text-left border-t border-sage/25 pt-5">
              <div className="flex flex-col sm:flex-row gap-5 items-center">
                <img
                  src={sampleProduct.image}
                  alt={sampleProduct.alt}
                  className="w-full sm:w-44 h-40 object-cover rounded-lg border border-sage/30"
                />
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-leaf">
                    {sampleProduct.category} &middot; Sample Product Preview
                  </span>
                  <p className="text-sm text-ink/80 leading-relaxed">
                    {sampleProduct.shortDescription}
                  </p>
                  <p className="text-xl font-bold text-forest">
                    &#8377;{sampleProduct.price.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <p className="text-xs text-ink/60">
                Full product detail pages and live inventory will be connected
                in an upcoming phase.
              </p>
            </div>
          ) : (
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed">
              {description}
            </p>
          )}

          {(categoryFilter || searchQuery || serviceParam) && (
            <div className="inline-block px-4 py-2 rounded-md bg-cream border border-sage/40 text-xs text-forest font-medium">
              {categoryFilter && (
                <span>Selected category: {categoryFilter}</span>
              )}
              {searchQuery && <span>Search query: &ldquo;{searchQuery}&rdquo;</span>}
              {serviceParam && <span>Selected service: {serviceParam}</span>}
            </div>
          )}

          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Homepage</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default PlaceholderPage;


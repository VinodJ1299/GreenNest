import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';

function FeaturedProducts({ onAddToCart }) {
  return (
    <section className="py-16 sm:py-20 bg-cream/60 border-y border-sage/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              Nursery Selection &middot; Illustrative Sample Catalog
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
              Featured Products
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-leaf transition-colors"
          >
            <span>View full shop</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SAMPLE_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;


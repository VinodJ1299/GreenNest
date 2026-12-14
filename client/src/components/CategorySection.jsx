import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';

function CategorySection() {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              Curated Collections
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
              Shop by Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-leaf transition-colors"
          >
            <span>Browse all collections</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              className="group flex flex-col bg-cream/55 border border-sage/35 rounded-xl overflow-hidden hover:border-leaf/60 hover:bg-cream transition-all duration-200"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-sage/20">
                <img
                  src={category.image}
                  alt={category.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-forest group-hover:text-leaf transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-ink/75 mt-1.5 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest mt-4 group-hover:gap-2.5 transition-all">
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4 text-leaf" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;


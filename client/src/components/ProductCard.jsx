import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Check } from 'lucide-react';

function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart?.(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-white border border-sage/35 rounded-xl overflow-hidden hover:border-leaf/60 transition-colors">
      <Link
        to={`/products/${product.id}`}
        className="aspect-[4/3] w-full overflow-hidden bg-cream block"
      >
        <img
          src={product.image}
          alt={product.alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-leaf uppercase tracking-wide">
              {product.category}
            </span>
            <span
              className="inline-flex items-center gap-1 text-ink/75"
              title="Illustrative sample rating"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
            </span>
          </div>

          <Link to={`/products/${product.id}`} className="block mt-1.5">
            <h3 className="text-lg font-semibold text-forest group-hover:text-leaf transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="text-sm text-ink/70 mt-1 line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-sage/25">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-forest">
              &#8377;{product.price.toLocaleString('en-IN')}
            </span>
            <Link
              to={`/products/${product.id}`}
              className="text-xs font-semibold text-forest hover:text-leaf underline underline-offset-4"
            >
              Product Details
            </Link>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
              added
                ? 'bg-leaf text-white'
                : 'bg-forest text-white hover:bg-leaf'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added to Cart</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;


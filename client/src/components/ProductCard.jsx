import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Check, Sprout } from 'lucide-react';

function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);

  const productId = product.id || product._id;
  const imageSrc = product.imageUrl || product.image || '';
  const descriptionText = product.description || product.shortDescription || '';
  const hasStockField = typeof product.stock === 'number';
  const isOutOfStock = hasStockField && product.stock <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart?.(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-white border border-sage/35 rounded-xl overflow-hidden hover:border-leaf/60 transition-colors">
      <Link
        to={`/products/${productId}`}
        className="aspect-[4/3] w-full overflow-hidden bg-cream block relative"
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-sage gap-2">
            <Sprout className="w-10 h-10 text-leaf/60" />
            <span className="text-xs font-medium text-ink/50">
              {product.category}
            </span>
          </div>
        )}

        {hasStockField && (
          <span
            className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              isOutOfStock
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-white/95 text-forest border border-sage/40'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : 'In Stock'}
          </span>
        )}
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-leaf uppercase tracking-wide">
              {product.category}
            </span>
            {typeof product.rating === 'number' ? (
              <span
                className="inline-flex items-center gap-1 text-ink/75"
                title="Illustrative sample rating"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
              </span>
            ) : (
              product.vendorName && (
                <span className="text-ink/55 truncate max-w-[130px]">
                  {product.vendorName}
                </span>
              )
            )}
          </div>

          <Link to={`/products/${productId}`} className="block mt-1.5">
            <h3 className="text-lg font-semibold text-forest group-hover:text-leaf transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="text-sm text-ink/70 mt-1 line-clamp-2">
            {descriptionText || 'Nursery-grown product available on GreenNest.'}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-sage/25">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-forest">
              &#8377;{Number(product.price).toLocaleString('en-IN')}
            </span>
            <Link
              to={`/products/${productId}`}
              className="text-xs font-semibold text-forest hover:text-leaf underline underline-offset-4"
            >
              Product Details
            </Link>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
              isOutOfStock
                ? 'bg-slate-100 text-ink/45 cursor-not-allowed border border-sage/30'
                : added
                ? 'bg-leaf text-white'
                : 'bg-forest text-white hover:bg-leaf'
            }`}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : added ? (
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

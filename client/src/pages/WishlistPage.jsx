import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Trash2,
  Sprout,
  Loader2,
  AlertCircle,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

function WishlistPage({ apiStatus = 'checking' }) {
  const {
    wishlist,
    wishlistLoading,
    wishlistError,
    refreshWishlist,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();
  const { addToCart } = useCart();

  const [busyId, setBusyId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleMoveToCart = async (product) => {
    setFeedback(null);
    setBusyId(product.id);
    try {
      await addToCart(product.id, 1);
      await removeFromWishlist(product.id);
      setFeedback({
        type: 'success',
        text: `"${product.name}" moved to your shopping cart.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to move item to cart.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId) => {
    setFeedback(null);
    setBusyId(productId);
    try {
      await removeFromWishlist(productId);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to remove item.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleClear = async () => {
    setFeedback(null);
    setClearing(true);
    try {
      await clearWishlist();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to clear wishlist.',
      });
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                Saved Plants &amp; Essentials
              </p>
              <h1 className="text-3xl font-semibold text-forest mt-1">
                My Wishlist ({wishlist.totalItems})
              </h1>
            </div>

            {wishlist.products.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                disabled={clearing}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{clearing ? 'Clearing...' : 'Clear Wishlist'}</span>
              </button>
            )}
          </div>

          {feedback && (
            <div
              role="status"
              className={`p-3.5 rounded-md text-sm border ${
                feedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {wishlistLoading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">Loading wishlist...</span>
            </div>
          ) : wishlistError ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{wishlistError}</p>
              <button
                type="button"
                onClick={refreshWishlist}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : wishlist.products.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <Heart className="w-9 h-9 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                Your wishlist is empty
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Save your favorite plants, planters, and gardening tools while
                browsing the shop.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf transition-colors"
              >
                <span>Explore Shop</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.products.map((product) => {
                const isOutOfStock = product.stock <= 0;
                const isBusy = busyId === product.id;

                return (
                  <article
                    key={product.id}
                    className="bg-white border border-sage/35 rounded-xl overflow-hidden flex flex-col"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="aspect-[4/3] bg-cream block overflow-hidden relative"
                    >
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sprout className="w-10 h-10 text-leaf/60" />
                        </div>
                      )}
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isOutOfStock
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-white/95 text-forest border border-sage/40'
                        }`}
                      >
                        {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                      </span>
                    </Link>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-xs font-medium text-leaf uppercase tracking-wide">
                          {product.category}
                        </span>
                        <Link
                          to={`/products/${product.id}`}
                          className="block mt-1"
                        >
                          <h2 className="text-lg font-semibold text-forest hover:text-leaf">
                            {product.name}
                          </h2>
                        </Link>
                        <p className="text-lg font-bold text-forest mt-2">
                          &#8377;{Number(product.price).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-sage/25">
                        <button
                          type="button"
                          disabled={isOutOfStock || isBusy}
                          onClick={() => handleMoveToCart(product)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                            isOutOfStock
                              ? 'bg-slate-100 text-ink/45 cursor-not-allowed'
                              : 'bg-forest text-white hover:bg-leaf disabled:opacity-60'
                          }`}
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>
                            {isOutOfStock ? 'Out of Stock' : 'Move to Cart'}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemove(product.id)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-sage/50 text-xs font-medium text-ink/75 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default WishlistPage;

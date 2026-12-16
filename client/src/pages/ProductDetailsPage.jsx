import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Sprout,
  ShoppingBag,
  Heart,
  Check,
  Minus,
  Plus,
  Store,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchProductById } from '../services/productService';
import {
  fetchProductReviews,
  checkReviewEligibility,
  submitProductReview,
} from '../services/reviewService';
import RatingSummary from '../components/reviews/RatingSummary';
import ReviewList from '../components/reviews/ReviewList';
import ReviewForm from '../components/reviews/ReviewForm';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

function ProductDetailsPage({ cartCount = 0, apiStatus = 'checking' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [cartActionError, setCartActionError] = useState('');

  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [eligibility, setEligibility] = useState({ eligible: false, eligibleOrderId: null });

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    try {
      const data = await fetchProductById(id);
      setProduct(data.product);
      setQuantity(1);
    } catch (err) {
      const status = err.response?.status;
      if (status === 400 || status === 404) {
        setNotFound(true);
        setError(err.response?.data?.message || 'Product not found.');
      } else {
        setError(
          err.response?.data?.message ||
            'Unable to load product details right now.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsError('');
    try {
      const data = await fetchProductReviews(id);
      setReviews(data.reviews || []);
      setReviewSummary(data.summary || null);
    } catch (err) {
      setReviewsError(
        err.response?.data?.message || 'Unable to load product reviews.'
      );
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
    loadReviews();
  }, [loadProduct, loadReviews]);

  useEffect(() => {
    let isMounted = true;
    if (!isAuthenticated || user?.role !== 'customer') {
      setEligibility({ eligible: false, eligibleOrderId: null });
      return;
    }
    checkReviewEligibility('product', id)
      .then((data) => {
        if (isMounted) {
          setEligibility({
            eligible: Boolean(data.eligible),
            eligibleOrderId: data.eligibleOrderId || null,
          });
        }
      })
      .catch(() => {
        if (isMounted) setEligibility({ eligible: false, eligibleOrderId: null });
      });
    return () => {
      isMounted = false;
    };
  }, [id, isAuthenticated, user?.role]);

  const handleSubmitReview = async ({ rating, title, comment }) => {
    await submitProductReview({
      productId: id,
      orderId: eligibility.eligibleOrderId,
      rating,
      title,
      comment,
    });
    setEligibility({ eligible: false, eligibleOrderId: null });
    await loadReviews();
  };

  const isOutOfStock = !product || product.stock <= 0;
  const maxStock = product?.stock || 0;

  const handleDecrease = () => {
    setQuantity((q) => Math.max(1, q - 1));
  };

  const handleIncrease = () => {
    setQuantity((q) => Math.min(maxStock, q + 1));
  };

  const handleAddToCart = async () => {
    if (isOutOfStock || adding) return;
    setCartActionError('');

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'customer') {
      setCartActionError('Only customer accounts can add items to the cart.');
      return;
    }

    const safeQty = Math.min(Math.max(1, quantity), maxStock);
    setAdding(true);
    try {
      await addToCart(product.id, safeQty);
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 2500);
    } catch (err) {
      setCartActionError(
        err.response?.data?.message || 'Unable to add item to cart.'
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar cartCount={cartCount} />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-16 flex flex-col items-center justify-center gap-3 text-forest">
              <Loader2 className="w-6 h-6 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading product details...
              </span>
            </div>
          ) : notFound ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <Sprout className="w-8 h-8 text-leaf mx-auto" />
              <h1 className="text-2xl font-semibold text-forest">
                Product Not Available
              </h1>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                {error ||
                  'This product may have been removed or is no longer active.'}
              </p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
              >
                Browse Available Products
              </Link>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{error}</p>
              <button
                type="button"
                onClick={loadProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <>
            <div className="bg-white border border-sage/35 rounded-xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Product Image */}
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-sage/30 bg-cream">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-sage">
                      <Sprout className="w-14 h-14 text-leaf/60" />
                      <span className="text-sm font-medium text-ink/50">
                        {product.category}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Product Details */}
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-cream border border-sage/40 text-xs font-semibold uppercase tracking-wide text-leaf">
                      {product.category}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        isOutOfStock
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-emerald-50 text-leaf border border-emerald-200'
                      }`}
                    >
                      {isOutOfStock
                        ? 'Out of Stock'
                        : `In Stock (${product.stock} available)`}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-semibold text-forest pt-1">
                    {product.name}
                  </h1>

                  <div className="flex items-center gap-2 text-sm text-ink/70">
                    <Store className="w-4 h-4 text-leaf" />
                    <span>Sold by {product.vendorName}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-sage/25">
                  <p className="text-3xl font-bold text-forest">
                    &#8377;{Number(product.price).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-ink/60 font-sans">
                    Description
                  </h2>
                  <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
                    {product.description ||
                      'Nursery-grown item listed by an approved GreenNest vendor.'}
                  </p>
                </div>

                {/* Quantity & Add to Cart */}
                <div className="space-y-4 pt-3 border-t border-sage/25">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-forest">
                      Quantity
                    </span>
                    <div className="inline-flex items-center border border-sage/60 rounded-md bg-cream/30">
                      <button
                        type="button"
                        onClick={handleDecrease}
                        disabled={isOutOfStock || quantity <= 1}
                        aria-label="Decrease quantity"
                        className="p-2.5 text-forest hover:bg-cream disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 text-sm font-semibold text-forest min-w-[2.5rem] text-center">
                        {isOutOfStock ? 0 : quantity}
                      </span>
                      <button
                        type="button"
                        onClick={handleIncrease}
                        disabled={isOutOfStock || quantity >= maxStock}
                        aria-label="Increase quantity"
                        className="p-2.5 text-forest hover:bg-cream disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={isOutOfStock || adding}
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-md text-sm font-semibold transition-colors ${
                        isOutOfStock
                          ? 'bg-slate-100 text-ink/45 cursor-not-allowed border border-sage/30'
                          : 'bg-forest text-white hover:bg-leaf disabled:opacity-60'
                      }`}
                    >
                      {adding ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Adding to Cart...</span>
                        </>
                      ) : addedNotice ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>
                            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        setCartActionError('');
                        if (!isAuthenticated) {
                          navigate('/login');
                          return;
                        }
                        if (user?.role !== 'customer') {
                          setCartActionError(
                            'Only customer accounts can save items to wishlist.'
                          );
                          return;
                        }
                        try {
                          await toggleWishlist(product.id);
                        } catch (err) {
                          setCartActionError(
                            err.response?.data?.message ||
                              'Unable to update wishlist.'
                          );
                        }
                      }}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border text-sm font-semibold transition-colors ${
                        isInWishlist(product.id)
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-forest/30 bg-white text-forest hover:bg-cream'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isInWishlist(product.id) ? 'fill-red-600' : ''
                        }`}
                      />
                      <span>
                        {isInWishlist(product.id)
                          ? 'Saved in Wishlist'
                          : 'Add to Wishlist'}
                      </span>
                    </button>
                  </div>

                  {cartActionError && (
                    <p className="text-xs text-red-700">{cartActionError}</p>
                  )}

                  {addedNotice && (
                    <div className="flex items-center gap-3 text-xs text-forest">
                      <span>
                        Saved {quantity} item(s) to your persistent cart.
                      </span>
                      <Link
                        to="/cart"
                        className="font-semibold underline underline-offset-4 hover:text-leaf"
                      >
                        View Cart
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Verified Customer Reviews */}
            <section className="mt-10 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-forest">
                  Customer Reviews &amp; Ratings
                </h2>
                <p className="text-sm text-ink/70 mt-1">
                  Feedback from verified GreenNest customers who received this product.
                </p>
              </div>

              {reviewsLoading ? (
                <div className="bg-white border border-sage/35 rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-ink/70">
                  <Loader2 className="w-4 h-4 animate-spin text-forest" />
                  <span>Loading reviews...</span>
                </div>
              ) : reviewsError ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700">
                  {reviewsError}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-5">
                    <RatingSummary summary={reviewSummary} />
                    {eligibility.eligible && (
                      <ReviewForm
                        onSubmit={handleSubmitReview}
                        submitLabel="Submit Product Review"
                      />
                    )}
                  </div>
                  <div className="lg:col-span-8">
                    <ReviewList reviews={reviews} typeLabel="Purchase" />
                  </div>
                </div>
              )}
            </section>
            </>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default ProductDetailsPage;

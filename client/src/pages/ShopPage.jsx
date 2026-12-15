import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Loader2,
  AlertCircle,
  RotateCcw,
  Sprout,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import {
  fetchPublicProducts,
  fetchProductCategories,
} from '../services/productService';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const CATEGORY_SLUG_TO_NAME = {
  'indoor-plants': 'Indoor Plants',
  'outdoor-plants': 'Outdoor Plants',
  'flowering-plants': 'Flowering Plants',
  seeds: 'Seeds',
  'pots-planters': 'Pots & Planters',
  'gardening-tools': 'Gardening Tools',
};

function ShopPage({ cartCount = 0, onAddToCart, apiStatus = 'checking' }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategoryRaw = searchParams.get('category') || '';
  const initialCategory =
    CATEGORY_SLUG_TO_NAME[initialCategoryRaw.toLowerCase()] || initialCategoryRaw;
  const initialSearch = searchParams.get('q') || '';

  // Immediate input states (debounced before API call)
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');

  // Active filter states sent to backend
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [debouncedMinPrice, setDebouncedMinPrice] = useState('');
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sync URL query params if user navigates via Navbar links while on /shop
  useEffect(() => {
    const rawCat = searchParams.get('category') || '';
    const mappedCat = CATEGORY_SLUG_TO_NAME[rawCat.toLowerCase()] || rawCat;
    const qParam = searchParams.get('q') || '';
    setSelectedCategory(mappedCat);
    setSearchInput(qParam);
    setDebouncedSearch(qParam);
    setPage(1);
  }, [searchParams]);

  // Debounce search and price inputs (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setDebouncedMinPrice(minPriceInput.trim());
      setDebouncedMaxPrice(maxPriceInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, minPriceInput, maxPriceInput]);

  // Load categories once
  useEffect(() => {
    let isMounted = true;
    fetchProductCategories()
      .then((data) => {
        if (isMounted && Array.isArray(data?.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {
        // Non-blocking; fallback options still work
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 12,
        sort: sortBy,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory) params.category = selectedCategory;
      if (debouncedMinPrice !== '') params.minPrice = debouncedMinPrice;
      if (debouncedMaxPrice !== '') params.maxPrice = debouncedMaxPrice;

      const data = await fetchPublicProducts(params);
      setProducts(data.products || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 12, totalPages: 0 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load products right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [
    page,
    sortBy,
    debouncedSearch,
    selectedCategory,
    debouncedMinPrice,
    debouncedMaxPrice,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleCategoryChange = (catName) => {
    setSelectedCategory(catName);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (catName) {
      next.set('category', catName);
    } else {
      next.delete('category');
    }
    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setDebouncedSearch('');
    setDebouncedMinPrice('');
    setDebouncedMaxPrice('');
    setSelectedCategory('');
    setSortBy('newest');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      selectedCategory ||
      debouncedMinPrice ||
      debouncedMaxPrice ||
      sortBy !== 'newest'
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar cartCount={cartCount} />

      <main className="flex-1 bg-cream/45">
        {/* Shop Header */}
        <section className="bg-cream border-b border-sage/30 py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              GreenNest Marketplace
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
              Shop Nursery Plants &amp; Essentials
            </h1>
            <p className="text-sm sm:text-base text-ink/75 mt-2 max-w-2xl">
              Browse live listings from approved nursery vendors on GreenNest.
            </p>
          </div>
        </section>

        {/* Filters & Results */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
          {/* Filter Bar */}
          <div className="bg-white border border-sage/35 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              {/* Search */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="shop-search"
                  className="block text-xs font-semibold text-forest mb-1"
                >
                  Search
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-ink/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="shop-search"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search plants, pots, seeds..."
                    className="w-full pl-9 pr-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="lg:col-span-3">
                <label
                  htmlFor="shop-category"
                  className="block text-xs font-semibold text-forest mb-1"
                >
                  Category
                </label>
                <select
                  id="shop-category"
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                >
                  <option value="">All Categories</option>
                  {(categories.length > 0
                    ? categories.map((c) => c.name)
                    : Object.values(CATEGORY_SLUG_TO_NAME)
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="lg:col-span-3 grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="shop-min-price"
                    className="block text-xs font-semibold text-forest mb-1"
                  >
                    Min &#8377;
                  </label>
                  <input
                    id="shop-min-price"
                    type="number"
                    min="0"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label
                    htmlFor="shop-max-price"
                    className="block text-xs font-semibold text-forest mb-1"
                  >
                    Max &#8377;
                  </label>
                  <input
                    id="shop-max-price"
                    type="number"
                    min="0"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    placeholder="5000"
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {/* Sort */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="shop-sort"
                  className="block text-xs font-semibold text-forest mb-1"
                >
                  Sort By
                </label>
                <select
                  id="shop-sort"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Filter Summary & Clear */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sage/20 text-xs text-ink/70">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-leaf" />
                <span>
                  {loading
                    ? 'Loading products...'
                    : `${pagination.total} product${
                        pagination.total === 1 ? '' : 's'
                      } found`}
                </span>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 font-semibold text-forest hover:text-leaf"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Product Grid / States */}
          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex flex-col items-center justify-center gap-3 text-forest">
              <Loader2 className="w-6 h-6 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Fetching nursery catalog...
              </span>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-forest">
                  Could not load products
                </h2>
                <p className="text-sm text-ink/70">{error}</p>
              </div>
              <button
                type="button"
                onClick={loadProducts}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-cream border border-sage/40">
                <Sprout className="w-6 h-6 text-leaf" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-forest">
                  {hasActiveFilters
                    ? 'No matching products found'
                    : 'No products published yet'}
                </h2>
                <p className="text-sm text-ink/70 max-w-md mx-auto">
                  {hasActiveFilters
                    ? 'Try adjusting your search keywords, category, or price range.'
                    : 'Approved nursery vendors have not published active products yet. Check back soon!'}
                </p>
              </div>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
                >
                  Clear All Filters
                </button>
              ) : (
                <Link
                  to="/"
                  className="inline-block px-5 py-2.5 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                >
                  Back to Homepage
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-sage/50 bg-white text-sm font-medium text-forest hover:bg-cream disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <span className="text-sm text-ink/75 font-medium px-2">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-sage/50 bg-white text-sm font-medium text-forest hover:bg-cream disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default ShopPage;

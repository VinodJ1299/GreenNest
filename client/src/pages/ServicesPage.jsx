import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Calendar,
  Clock,
  UserCheck,
  Loader2,
  AlertCircle,
  RotateCcw,
  Sprout,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  fetchPublicServices,
  fetchServiceCategories,
} from '../services/serviceService';

const SERVICE_SLUG_TO_NAME = {
  'home-gardening': 'Home Gardening',
  'lawn-maintenance': 'Lawn Maintenance',
  'plant-care': 'Plant Care',
  'pruning-services': 'Pruning Services',
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

function ServicesPage({ apiStatus = 'checking' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCat =
    searchParams.get('category') || searchParams.get('service') || '';
  const initialCategory =
    SERVICE_SLUG_TO_NAME[rawCat.toLowerCase()] || rawCat;

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let isMounted = true;
    fetchServiceCategories()
      .then((data) => {
        if (isMounted && Array.isArray(data?.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12, sort: sortBy };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory) params.category = selectedCategory;

      const data = await fetchPublicServices(params);
      setServices(data.services || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 12, totalPages: 0 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load gardening services right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, debouncedSearch, selectedCategory]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleCategoryChange = (catName) => {
    setSelectedCategory(catName);
    setPage(1);
    const next = new URLSearchParams();
    if (catName) next.set('category', catName);
    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategory('');
    setSortBy('newest');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(
    debouncedSearch || selectedCategory || sortBy !== 'newest'
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45">
        <section className="bg-cream border-b border-sage/30 py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              Verified Gardeners
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
              Gardening &amp; Landscaping Services
            </h1>
            <p className="text-sm sm:text-base text-ink/75 mt-2 max-w-2xl">
              Book trusted, admin-approved gardening specialists for home
              gardens, lawn upkeep, plant care, and seasonal pruning.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
          {/* Filter Bar */}
          <div className="bg-white border border-sage/35 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label
                htmlFor="service-search"
                className="block text-xs font-semibold text-forest mb-1"
              >
                Search Services
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-ink/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="service-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search lawn care, pruning, balcony..."
                  className="w-full pl-9 pr-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="service-category"
                className="block text-xs font-semibold text-forest mb-1"
              >
                Category
              </label>
              <select
                id="service-category"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
              >
                <option value="">All Categories</option>
                {(categories.length > 0
                  ? categories.map((c) => c.name)
                  : Object.values(SERVICE_SLUG_TO_NAME)
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="service-sort"
                className="block text-xs font-semibold text-forest mb-1"
              >
                Sort By
              </label>
              <select
                id="service-sort"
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

            {hasFilters && (
              <div className="sm:col-span-12 flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-leaf"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              </div>
            )}
          </div>

          {/* Grid / States */}
          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex flex-col items-center justify-center gap-3 text-forest">
              <Loader2 className="w-6 h-6 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading gardening services...
              </span>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{error}</p>
              <button
                type="button"
                onClick={loadServices}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : services.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-4">
              <Sprout className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                {hasFilters
                  ? 'No matching gardening services found'
                  : 'No gardening services published yet'}
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                {hasFilters
                  ? 'Try clearing your search or selecting another category.'
                  : 'Approved gardeners have not published services yet. Check back soon!'}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                  <article
                    key={service.id}
                    className="bg-white border border-sage/35 rounded-xl overflow-hidden flex flex-col hover:border-leaf/60 transition-colors"
                  >
                    <div className="aspect-[16/10] w-full bg-cream overflow-hidden relative">
                      {service.imageUrl ? (
                        <img
                          src={service.imageUrl}
                          alt={service.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-sage gap-2">
                          <Sprout className="w-10 h-10 text-leaf/60" />
                          <span className="text-xs font-medium text-ink/50">
                            {service.category}
                          </span>
                        </div>
                      )}
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          service.gardenerAvailable
                            ? 'bg-white/95 text-forest border border-sage/40'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {service.gardenerAvailable
                          ? 'Available'
                          : 'Currently Unavailable'}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-leaf">
                          {service.category}
                        </span>
                        <h2 className="text-xl font-semibold text-forest">
                          {service.name}
                        </h2>
                        <p className="text-sm text-ink/75 line-clamp-2 leading-relaxed">
                          {service.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-ink/70">
                          <span className="inline-flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-leaf" />
                            <span>{service.gardenerName}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-leaf" />
                            <span>{service.duration}</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-sage/25 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-lg font-bold text-forest">
                            &#8377;
                            {Number(service.price).toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs text-ink/60 ml-1">
                            /{service.pricingType === 'hourly' ? 'hr' : 'visit'}
                          </span>
                        </div>

                        <Link
                          to={`/services/${service.id}/book`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Book Service</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-sage/50 bg-white text-sm font-medium text-forest disabled:opacity-45"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <span className="text-sm font-medium text-ink/75">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-sage/50 bg-white text-sm font-medium text-forest disabled:opacity-45"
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

export default ServicesPage;

import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  Store,
  Sprout,
  Package,
  ShoppingCart,
  Calendar,
  ShieldCheck,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Star,
  BarChart3,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardTable from '../../components/dashboard/DashboardTable';
import {
  fetchAdminDashboard,
  updateUserApproval,
  updateUserStatus,
  adminDeleteProduct,
} from '../../services/dashboardService';
import { fetchAdminOrders } from '../../services/orderService';
import { fetchAdminBookings } from '../../services/bookingService';
import {
  fetchAdminReviews,
  moderateAdminReview,
  deleteAdminReview,
} from '../../services/reviewService';
import AdminAnalyticsPanel from '../../components/analytics/AdminAnalyticsPanel';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'vendors', label: 'Vendor Management', icon: Store },
  { id: 'gardeners', label: 'Gardener Management', icon: Sprout },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'monitoring', label: 'Orders & Bookings', icon: ShoppingCart },
  { id: 'reviews', label: 'Review Moderation', icon: Star },
];

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [filteredOrders, setFilteredOrders] = useState(null);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');
  const [filteredBookings, setFilteredBookings] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [confirmKey, setConfirmKey] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewTypeFilter, setReviewTypeFilter] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewConfirmId, setReviewConfirmId] = useState(null);

  const loadAdminData = useCallback(async () => {
    try {
      const data = await fetchAdminDashboard();
      setDashboardData(data);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load administrator dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const loadAdminReviews = useCallback(async (type = reviewTypeFilter, search = reviewSearch) => {
    setReviewsLoading(true);
    try {
      const params = {};
      if (type) params.type = type;
      if (search.trim()) params.search = search.trim();
      const data = await fetchAdminReviews(params);
      setReviews(data.reviews || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load reviews.',
      });
    } finally {
      setReviewsLoading(false);
    }
  }, [reviewTypeFilter, reviewSearch]);

  useEffect(() => {
    if (activeTab === 'reviews') {
      loadAdminReviews();
    }
  }, [activeTab, loadAdminReviews]);

  const handleToggleReviewPublish = async (review) => {
    setFeedback(null);
    try {
      const nextPublished = !review.isPublished;
      const res = await moderateAdminReview(review.id, {
        isPublished: nextPublished,
        moderationNote: nextPublished ? '' : 'Unpublished by administrator',
      });
      setFeedback({ type: 'success', text: res.message || 'Review updated.' });
      await loadAdminReviews();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update review.',
      });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    setFeedback(null);
    try {
      const res = await deleteAdminReview(reviewId);
      setReviewConfirmId(null);
      setFeedback({ type: 'success', text: res.message || 'Review deleted.' });
      await loadAdminReviews();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete review.',
      });
    }
  };

  const handleApprovalToggle = async (userId, nextApproved) => {
    setFeedback(null);
    try {
      const res = await updateUserApproval(userId, nextApproved);
      setFeedback({ type: 'success', text: res.message });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update approval.',
      });
    }
  };

  const handleStatusToggle = async (userId, nextActive) => {
    setFeedback(null);
    try {
      const res = await updateUserStatus(userId, nextActive);
      setFeedback({ type: 'success', text: res.message });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update account status.',
      });
    }
  };

  const handleDeleteProduct = async (productId) => {
    setFeedback(null);
    try {
      const res = await adminDeleteProduct(productId);
      setFeedback({ type: 'success', text: res.message });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete product.',
      });
    }
  };

  const handleOrderFilterChange = async (status) => {
    setOrderStatusFilter(status);
    try {
      const res = await fetchAdminOrders(status);
      setFilteredOrders(res.orders || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to filter orders.',
      });
    }
  };

  const handleBookingFilterChange = async (status) => {
    setBookingStatusFilter(status);
    try {
      const res = await fetchAdminBookings(status);
      setFilteredBookings(res.bookings || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to filter bookings.',
      });
    }
  };

  const stats = dashboardData?.stats || {
    totalUsers: 0,
    totalVendors: 0,
    totalGardeners: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalBookings: 0,
    pendingVendorApprovals: 0,
    pendingGardenerApprovals: 0,
  };

  const allUsers = dashboardData?.users || [];
  const vendors = allUsers.filter((u) => u.role === 'vendor');
  const gardeners = allUsers.filter((u) => u.role === 'gardener');
  const pendingApprovals = allUsers.filter(
    (u) => (u.role === 'vendor' || u.role === 'gardener') && !u.isApproved
  );

  const userColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="capitalize font-medium text-forest">{row.role}</span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            row.isActive
              ? 'bg-emerald-50 text-leaf border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {row.isActive ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        row.role !== 'admin' ? (
          confirmKey === `status:${row.id}` ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmKey(null);
                  handleStatusToggle(row.id, !row.isActive);
                }}
                className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-medium"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmKey(null)}
                className="px-2 py-1 rounded border border-sage/60 text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                row.isActive
                  ? setConfirmKey(`status:${row.id}`)
                  : handleStatusToggle(row.id, true)
              }
              className="px-3 py-1 rounded-md border border-sage/60 text-xs font-medium text-forest hover:bg-cream"
            >
              {row.isActive ? 'Disable' : 'Activate'}
            </button>
          )
        ) : (
          <span className="text-xs text-ink/50">Protected</span>
        ),
    },
  ];

  const partnerColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => <span className="capitalize">{row.role}</span>,
    },
    {
      key: 'isApproved',
      label: 'Approval',
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            row.isApproved
              ? 'bg-emerald-50 text-leaf border border-emerald-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          {row.isApproved ? 'Approved' : 'Pending'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Manage Approval',
      render: (row) =>
        confirmKey === `approval:${row.id}` ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmKey(null);
                handleApprovalToggle(row.id, false);
              }}
              className="px-2.5 py-1 rounded bg-amber-700 text-white text-xs font-medium"
            >
              Confirm Revoke
            </button>
            <button
              type="button"
              onClick={() => setConfirmKey(null)}
              className="px-2 py-1 rounded border border-sage/60 text-xs"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              row.isApproved
                ? setConfirmKey(`approval:${row.id}`)
                : handleApprovalToggle(row.id, true)
            }
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              row.isApproved
                ? 'border border-amber-300 text-amber-900 hover:bg-amber-50'
                : 'bg-forest text-white hover:bg-leaf'
            }`}
          >
            {row.isApproved ? 'Revoke' : 'Approve'}
          </button>
        ),
    },
  ];

  const productColumns = [
    { key: 'name', label: 'Product' },
    { key: 'category', label: 'Category' },
    {
      key: 'vendor',
      label: 'Vendor',
      render: (row) => row.vendor?.name || 'Unknown',
    },
    {
      key: 'price',
      label: 'Price',
      render: (row) => `₹${Number(row.price).toLocaleString('en-IN')}`,
    },
    { key: 'stock', label: 'Stock' },
    {
      key: 'actions',
      label: 'Remove',
      render: (row) =>
        confirmKey === `product:${row._id}` ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmKey(null);
                handleDeleteProduct(row._id);
              }}
              className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-medium"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmKey(null)}
              className="px-2 py-1 rounded border border-sage/60 text-xs"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmKey(`product:${row._id}`)}
            aria-label={`Remove ${row.name}`}
            className="p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        ),
    },
  ];

  return (
    <DashboardLayout
      title="Administrator Dashboard"
      subtitle="Platform governance, user approvals, catalog oversight, and monitoring"
      roleLabel="System Admin"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
          <Loader2 className="w-5 h-5 animate-spin text-leaf" />
          <span className="text-sm font-medium">
            Loading platform overview...
          </span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-800 text-sm">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-2 p-3.5 rounded-md text-sm border ${
                feedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-leaf" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Registered Users"
                  value={stats.totalUsers}
                  icon={Users}
                />
                <StatCard
                  label="Total Vendors"
                  value={stats.totalVendors}
                  subtitle={`${stats.pendingVendorApprovals} pending approval`}
                  icon={Store}
                />
                <StatCard
                  label="Total Gardeners"
                  value={stats.totalGardeners}
                  subtitle={`${stats.pendingGardenerApprovals} pending approval`}
                  icon={Sprout}
                />
                <StatCard
                  label="Total Products"
                  value={stats.totalProducts}
                  icon={Package}
                />
                <StatCard
                  label="Total Orders"
                  value={stats.totalOrders}
                  icon={ShoppingCart}
                />
                <StatCard
                  label="Service Bookings"
                  value={stats.totalBookings}
                  subtitle={`${stats.pendingBookings || 0} pending · ${
                    stats.confirmedBookings || 0
                  } confirmed · ${stats.cancelledBookings || 0} cancelled`}
                  icon={Calendar}
                />
                <StatCard
                  label="Pending Vendors"
                  value={stats.pendingVendorApprovals}
                  icon={ShieldCheck}
                />
                <StatCard
                  label="Pending Gardeners"
                  value={stats.pendingGardenerApprovals}
                  icon={ShieldCheck}
                />
              </div>

              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-forest">
                  Pending Vendor &amp; Gardener Approvals
                </h2>
                <DashboardTable
                  columns={partnerColumns}
                  data={pendingApprovals}
                  emptyTitle="No pending approvals"
                  emptyDescription="All vendor and gardener applications have been reviewed."
                />
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-forest">
                  User Management
                </h2>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    aria-label="Search users"
                    className="px-3 py-1.5 rounded-md border border-sage/60 bg-white text-xs focus:outline-none focus:border-forest"
                  />
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    aria-label="Filter users by role"
                    className="px-3 py-1.5 rounded-md border border-sage/60 bg-white text-xs font-medium text-forest focus:outline-none focus:border-forest"
                  >
                    <option value="">All Roles</option>
                    <option value="customer">Customer</option>
                    <option value="vendor">Vendor</option>
                    <option value="gardener">Gardener</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <DashboardTable
                columns={userColumns}
                data={allUsers.filter((u) => {
                  const matchesRole = !userRoleFilter || u.role === userRoleFilter;
                  const q = userSearch.trim().toLowerCase();
                  const matchesSearch =
                    !q ||
                    u.name?.toLowerCase().includes(q) ||
                    u.email?.toLowerCase().includes(q);
                  return matchesRole && matchesSearch;
                })}
                emptyTitle="No matching users found"
                emptyDescription="Try clearing your search or role filter."
              />
            </div>
          )}

          {activeTab === 'vendors' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Vendor Management
              </h2>
              <DashboardTable
                columns={partnerColumns}
                data={vendors}
                emptyTitle="No vendor accounts registered"
                emptyDescription="Vendor accounts provisioned for nurseries will appear here for approval."
              />
            </div>
          )}

          {activeTab === 'gardeners' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Gardener Management
              </h2>
              <DashboardTable
                columns={partnerColumns}
                data={gardeners}
                emptyTitle="No gardener accounts registered"
                emptyDescription="Gardener accounts will appear here for verification and approval."
              />
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Product Management
              </h2>
              <DashboardTable
                columns={productColumns}
                data={dashboardData?.products || []}
                emptyTitle="No vendor products listed yet"
                emptyDescription="Products added by approved vendors will appear here."
              />
            </div>
          )}

          {activeTab === 'monitoring' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-forest">
                    Order Monitoring
                  </h2>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => handleOrderFilterChange(e.target.value)}
                    aria-label="Filter orders by status"
                    className="px-3 py-1.5 rounded-md border border-sage/60 bg-white text-xs font-medium text-forest focus:outline-none focus:border-forest self-start sm:self-auto"
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <DashboardTable
                  columns={[
                    { key: 'orderNumber', label: 'Order #' },
                    {
                      key: 'customer',
                      label: 'Customer',
                      render: (row) => row.customer?.name || 'Customer',
                    },
                    {
                      key: 'totalAmount',
                      label: 'Amount',
                      render: (row) =>
                        `₹${Number(row.totalAmount).toLocaleString('en-IN')}`,
                    },
                    {
                      key: 'paymentStatus',
                      label: 'Payment',
                      render: (row) =>
                        `${row.paymentMethod} (${row.paymentStatus})`,
                    },
                    {
                      key: 'orderStatus',
                      label: 'Status',
                      render: (row) => (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-cream border border-sage/40 text-forest">
                          {row.orderStatus}
                        </span>
                      ),
                    },
                  ]}
                  data={
                    filteredOrders !== null
                      ? filteredOrders
                      : dashboardData?.orders || []
                  }
                  emptyTitle="No orders found"
                  emptyDescription="Customer orders placed on GreenNest will appear here."
                />
              </div>

              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-forest">
                    Booking Monitoring
                  </h2>
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => handleBookingFilterChange(e.target.value)}
                    aria-label="Filter bookings by status"
                    className="px-3 py-1.5 rounded-md border border-sage/60 bg-white text-xs font-medium text-forest focus:outline-none focus:border-forest self-start sm:self-auto"
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <DashboardTable
                  columns={[
                    { key: 'bookingNumber', label: 'Booking #' },
                    { key: 'serviceName', label: 'Service' },
                    {
                      key: 'customer',
                      label: 'Customer',
                      render: (row) => row.customer?.name || 'Customer',
                    },
                    {
                      key: 'gardener',
                      label: 'Gardener',
                      render: (row) => row.gardener?.name || 'Gardener',
                    },
                    {
                      key: 'scheduledDate',
                      label: 'Schedule',
                      render: (row) =>
                        `${row.scheduledDate} · ${row.scheduledTime}`,
                    },
                    {
                      key: 'bookingStatus',
                      label: 'Status',
                      render: (row) => (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-cream border border-sage/40 text-forest">
                          {row.bookingStatus}
                        </span>
                      ),
                    },
                  ]}
                  data={
                    filteredBookings !== null
                      ? filteredBookings
                      : dashboardData?.bookings || []
                  }
                  emptyTitle="No bookings to monitor"
                  emptyDescription="Customer gardening service bookings will appear here."
                />
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-forest">
                    Customer Review Moderation
                  </h2>
                  <p className="text-xs text-ink/65">
                    Publish, unpublish, or remove inappropriate customer reviews.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={reviewSearch}
                    onChange={(e) => setReviewSearch(e.target.value)}
                    placeholder="Search reviewer or text..."
                    aria-label="Search reviews"
                    className="px-3 py-1.5 rounded-md border border-sage/60 bg-white text-xs text-forest focus:outline-none focus:border-forest"
                  />
                  <select
                    value={reviewTypeFilter}
                    onChange={(e) => setReviewTypeFilter(e.target.value)}
                    aria-label="Filter reviews by type"
                    className="px-3 py-1.5 rounded-md border border-sage/60 bg-white text-xs font-medium text-forest focus:outline-none focus:border-forest"
                  >
                    <option value="">All Types</option>
                    <option value="product">Products</option>
                    <option value="service">Services</option>
                  </select>
                </div>
              </div>

              {reviewsLoading ? (
                <div className="bg-white border border-sage/35 rounded-xl p-10 flex items-center justify-center gap-2 text-sm text-forest">
                  <Loader2 className="w-4 h-4 animate-spin text-leaf" />
                  <span>Loading reviews...</span>
                </div>
              ) : (
                <DashboardTable
                  columns={[
                    {
                      key: 'target',
                      label: 'Item',
                      render: (row) => (
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-leaf">
                            {row.reviewType}
                          </span>
                          <p className="text-sm font-medium text-forest">
                            {row.product?.name || row.gardeningService?.name || 'Item'}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: 'customer',
                      label: 'Reviewer',
                      render: (row) => (
                        <div>
                          <p className="text-sm font-medium text-forest">
                            {row.customer?.name || 'Customer'}
                          </p>
                          <p className="text-xs text-ink/60">
                            {row.customer?.email || ''}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: 'rating',
                      label: 'Rating',
                      render: (row) => (
                        <span className="font-semibold text-forest">
                          {row.rating} / 5
                        </span>
                      ),
                    },
                    {
                      key: 'comment',
                      label: 'Review',
                      render: (row) => (
                        <div className="max-w-xs">
                          <p className="text-xs font-semibold text-forest truncate">
                            {row.title}
                          </p>
                          <p className="text-xs text-ink/75 line-clamp-2">
                            {row.comment}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: 'isPublished',
                      label: 'Status',
                      render: (row) => (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            row.isPublished
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {row.isPublished ? 'Published' : 'Unpublished'}
                        </span>
                      ),
                    },
                    {
                      key: 'actions',
                      label: 'Actions',
                      render: (row) => (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleReviewPublish(row)}
                            className="px-2.5 py-1 rounded text-xs font-medium border border-forest/30 text-forest hover:bg-cream transition-colors"
                          >
                            {row.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          {reviewConfirmId === row.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(row.id)}
                                className="px-2 py-1 rounded text-xs font-medium bg-red-600 text-white hover:bg-red-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setReviewConfirmId(null)}
                                className="px-2 py-1 rounded text-xs font-medium border border-sage/50 text-ink/70"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setReviewConfirmId(row.id)}
                              className="p-1.5 rounded text-red-600 hover:bg-red-50 transition-colors"
                              aria-label="Delete review"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ),
                    },
                  ]}
                  data={reviews}
                  emptyTitle="No reviews found"
                  emptyDescription="Customer reviews for products and gardening services will appear here."
                />
              )}
            </div>
          )}

          {activeTab === 'analytics' && <AdminAnalyticsPanel />}
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminDashboard;

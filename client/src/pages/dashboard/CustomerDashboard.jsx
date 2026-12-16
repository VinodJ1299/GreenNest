import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Calendar,
  Heart,
  UserCog,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardTable from '../../components/dashboard/DashboardTable';
import { useAuth } from '../../context/AuthContext';
import {
  fetchCustomerDashboard,
  updateCustomerProfile,
} from '../../services/dashboardService';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'My Orders', icon: ShoppingBag },
  { id: 'bookings', label: 'Service Bookings', icon: Calendar },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'settings', label: 'Account Settings', icon: UserCog },
];

function CustomerDashboard() {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  useEffect(() => {
    let isMounted = true;

    fetchCustomerDashboard()
      .then((data) => {
        if (!isMounted) return;
        setDashboardData(data);
        if (data?.user) {
          setProfileForm({
            name: data.user.name || '',
            phone: data.user.phone || '',
            address: data.user.address || '',
          });
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load customer dashboard.'
          );
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (profileForm.name.trim().length < 2) {
      setProfileFeedback({
        type: 'error',
        text: 'Name must be at least 2 characters.',
      });
      return;
    }

    setSavingProfile(true);
    try {
      const data = await updateCustomerProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        address: profileForm.address.trim(),
      });
      setDashboardData((prev) => ({ ...prev, user: data.user }));
      await refreshUser();
      setProfileFeedback({
        type: 'success',
        text: data?.message || 'Profile updated successfully.',
      });
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const stats = dashboardData?.stats || {
    totalOrders: 0,
    activeBookings: 0,
    wishlistCount: 0,
  };

  const orderColumns = [
    {
      key: 'orderNumber',
      label: 'Order',
      render: (row) => (
        <Link
          to={`/orders/${row._id}`}
          className="font-semibold text-forest hover:text-leaf underline underline-offset-4"
        >
          {row.orderNumber}
        </Link>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) =>
        new Date(row.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        }),
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (row) => `₹${Number(row.totalAmount).toLocaleString('en-IN')}`,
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
  ];

  const bookingColumns = [
    {
      key: 'serviceName',
      label: 'Service',
      render: (row) => (
        <Link
          to={`/my-bookings/${row._id}`}
          className="font-semibold text-forest hover:text-leaf underline underline-offset-4"
        >
          {row.serviceName}
        </Link>
      ),
    },
    {
      key: 'scheduledDate',
      label: 'Scheduled',
      render: (row) => `${row.scheduledDate} · ${row.scheduledTime}`,
    },
    {
      key: 'gardener',
      label: 'Gardener',
      render: (row) => row.gardener?.name || 'Assigned Gardener',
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
  ];

  return (
    <DashboardLayout
      title="Customer Dashboard"
      subtitle="Manage your plants, orders, gardening bookings, and account details"
      roleLabel="Customer Account"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
          <Loader2 className="w-5 h-5 animate-spin text-leaf" />
          <span className="text-sm font-medium">Loading your dashboard...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-800 text-sm">
          {error}
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome & Profile Summary */}
              <div className="bg-white border border-sage/35 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                    Welcome Back
                  </p>
                  <h2 className="text-2xl font-semibold text-forest mt-1">
                    Hello, {dashboardData?.user?.name || user?.name}
                  </h2>
                  <p className="text-sm text-ink/70 mt-1">
                    {dashboardData?.user?.email || user?.email}
                    {dashboardData?.user?.phone
                      ? ` · ${dashboardData.user.phone}`
                      : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    to="/shop"
                    className="px-4 py-2 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
                  >
                    Browse Plants
                  </Link>
                  <Link
                    to="/wishlist"
                    className="px-4 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                  >
                    Wishlist ({stats.wishlistCount || 0})
                  </Link>
                  <Link
                    to="/my-bookings"
                    className="px-4 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                  >
                    My Bookings
                  </Link>
                  <Link
                    to="/my-reviews"
                    className="px-4 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                  >
                    My Reviews
                  </Link>
                  <Link
                    to="/profile"
                    className="px-4 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/addresses"
                    className="px-4 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                  >
                    Addresses
                  </Link>
                  <Link
                    to="/account-settings"
                    className="px-4 py-2 rounded-md border border-forest/30 text-forest text-sm font-medium hover:bg-cream transition-colors"
                  >
                    Security
                  </Link>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                  label="Total Orders"
                  value={stats.totalOrders}
                  subtitle="View order history"
                  icon={ShoppingBag}
                />
                <StatCard
                  label="Saved in Wishlist"
                  value={stats.wishlistCount || 0}
                  subtitle="View saved plants"
                  icon={Heart}
                />
                <StatCard
                  label="Total Bookings"
                  value={stats.totalBookings || 0}
                  subtitle={`${stats.pendingBookings || 0} pending · ${
                    stats.confirmedBookings || 0
                  } confirmed`}
                  icon={Calendar}
                />
                <StatCard
                  label="Confirmed Bookings"
                  value={stats.confirmedBookings || 0}
                  icon={Calendar}
                />
              </div>

              {/* Recent Orders & Recent Service Bookings */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-forest">
                    Recent Orders
                  </h3>
                  <DashboardTable
                    columns={orderColumns}
                    data={dashboardData?.recentOrders || []}
                    emptyTitle="No orders yet"
                    emptyDescription="Your plant and gardening essential orders will appear here once the checkout module launches."
                    emptyAction={
                      <Link
                        to="/shop"
                        className="inline-block px-4 py-2 rounded-md bg-forest text-white text-xs font-medium hover:bg-leaf transition-colors"
                      >
                        Explore Storefront
                      </Link>
                    }
                  />
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-forest">
                    Recent Service Bookings
                  </h3>
                  <DashboardTable
                    columns={bookingColumns}
                    data={dashboardData?.recentBookings || []}
                    emptyTitle="No service bookings yet"
                    emptyDescription="Your scheduled home gardening, lawn maintenance, and pruning visits will appear here."
                    emptyAction={
                      <Link
                        to="/services"
                        className="inline-block px-4 py-2 rounded-md border border-forest/30 text-forest text-xs font-medium hover:bg-cream transition-colors"
                      >
                        View Gardening Services
                      </Link>
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-forest">My Orders</h2>
              <DashboardTable
                columns={orderColumns}
                data={dashboardData?.recentOrders || []}
                emptyTitle="No orders found"
                emptyDescription="Order placement and tracking will be connected in an upcoming phase."
              />
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-forest">
                Active Gardening Bookings
              </h2>
              <DashboardTable
                columns={bookingColumns}
                data={dashboardData?.recentBookings || []}
                emptyTitle="No active bookings"
                emptyDescription="Gardening service scheduling will be available in an upcoming update."
              />
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="bg-white border border-sage/35 rounded-xl p-8 text-center space-y-3">
              <Heart className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                Saved Plants Wishlist
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                Wishlist persistence is coming soon. Meanwhile, browse our
                curated plant collections on the storefront.
              </p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
              >
                Explore Plants
              </Link>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border border-sage/35 rounded-xl p-6 sm:p-8 max-w-2xl space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-forest">
                  Account Settings &amp; Edit Profile
                </h2>
                <p className="text-sm text-ink/70 mt-1">
                  Update your contact details stored in GreenNest.
                </p>
              </div>

              {profileFeedback && (
                <div
                  role="status"
                  className={`flex items-center gap-2 p-3.5 rounded-md text-sm border ${
                    profileFeedback.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-800'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  {profileFeedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-leaf" />
                  )}
                  <span>{profileFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-sm font-medium text-forest mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="block text-sm font-medium text-forest mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={dashboardData?.user?.email || user?.email || ''}
                    disabled
                    className="w-full px-3.5 py-2.5 rounded-md border border-sage/40 bg-cream/60 text-sm text-ink/60 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block text-sm font-medium text-forest mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-address"
                    className="block text-sm font-medium text-forest mb-1.5"
                  >
                    Delivery / Garden Address
                  </label>
                  <textarea
                    id="profile-address"
                    rows={3}
                    value={profileForm.address}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    placeholder="Enter your address for plant deliveries or gardening visits"
                    className="w-full px-3.5 py-2.5 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
                >
                  {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default CustomerDashboard;

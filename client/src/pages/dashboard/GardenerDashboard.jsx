import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  CheckCircle2,
  IndianRupee,
  SlidersHorizontal,
  History,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardTable from '../../components/dashboard/DashboardTable';
import {
  fetchGardenerDashboard,
  updateGardenerSettings,
} from '../../services/dashboardService';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'requests', label: 'Booking Requests', icon: Clock },
  { id: 'availability', label: 'Availability & Pricing', icon: SlidersHorizontal },
  { id: 'history', label: 'Service History', icon: History },
];

function GardenerDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isAvailable, setIsAvailable] = useState(true);
  const [hourlyRate, setHourlyRate] = useState('499');
  const [specialtiesText, setSpecialtiesText] = useState(
    'Home Gardening, Plant Care'
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let isMounted = true;

    fetchGardenerDashboard()
      .then((data) => {
        if (!isMounted) return;
        setDashboardData(data);
        if (data?.gardenerProfile) {
          setIsAvailable(Boolean(data.gardenerProfile.isAvailable));
          setHourlyRate(String(data.gardenerProfile.hourlyRate ?? 499));
          setSpecialtiesText(
            (data.gardenerProfile.specialties || []).join(', ')
          );
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load gardener dashboard.'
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

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (Number(hourlyRate) < 0) {
      setFeedback({
        type: 'error',
        text: 'Hourly rate must be a non-negative amount.',
      });
      return;
    }

    setSaving(true);
    try {
      const specialties = specialtiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const data = await updateGardenerSettings({
        isAvailable,
        hourlyRate: Number(hourlyRate),
        specialties,
      });

      setDashboardData((prev) => ({
        ...prev,
        gardenerProfile: data.gardenerProfile,
      }));
      setFeedback({
        type: 'success',
        text: data?.message || 'Availability and pricing updated.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save gardener settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const stats = dashboardData?.stats || {
    upcomingBookings: 0,
    pendingRequests: 0,
    completedServices: 0,
    totalEarnings: 0,
  };

  const bookingColumns = [
    { key: 'service', label: 'Service Type' },
    { key: 'customer', label: 'Customer' },
    { key: 'scheduledDate', label: 'Requested Date' },
    { key: 'actions', label: 'Accept / Reject' },
  ];

  const historyColumns = [
    { key: 'service', label: 'Service' },
    { key: 'completedDate', label: 'Completed On' },
    { key: 'amount', label: 'Amount (INR)' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <DashboardLayout
      title="Gardener Dashboard"
      subtitle="Manage service availability, pricing, booking requests, and earnings"
      roleLabel="Approved Gardener"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
          <Loader2 className="w-5 h-5 animate-spin text-leaf" />
          <span className="text-sm font-medium">
            Loading gardener workspace...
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                label="Upcoming Bookings"
                value={stats.upcomingBookings}
                icon={CalendarCheck}
              />
              <StatCard
                label="Pending Requests"
                value={stats.pendingRequests}
                icon={Clock}
              />
              <StatCard
                label="Completed Services"
                value={stats.completedServices}
                icon={CheckCircle2}
              />
              <StatCard
                label="Earnings Overview"
                value={`₹${stats.totalEarnings.toLocaleString('en-IN')}`}
                subtitle={`Rate: ₹${Number(hourlyRate || 0).toLocaleString('en-IN')}/visit`}
                icon={IndianRupee}
              />
            </div>
          )}

          {(activeTab === 'overview' || activeTab === 'availability') && (
            <div className="bg-white border border-sage/35 rounded-xl p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-forest">
                  Availability &amp; Service Pricing
                </h2>
                <p className="text-xs text-ink/65 mt-1">
                  Changes here are saved directly to your gardener profile in
                  MongoDB.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <label className="flex items-center justify-between p-4 rounded-lg bg-cream/60 border border-sage/35 cursor-pointer">
                  <div>
                    <span className="text-sm font-semibold text-forest block">
                      Available for New Bookings
                    </span>
                    <span className="text-xs text-ink/65">
                      Toggle off when you are fully booked or on leave.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 rounded border-sage text-forest focus:ring-forest"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="gardener-rate"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Starting Service Rate (INR)
                    </label>
                    <input
                      id="gardener-rate"
                      type="number"
                      min="0"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="gardener-specialties"
                      className="block text-xs font-semibold text-forest mb-1.5"
                    >
                      Specialties (comma-separated)
                    </label>
                    <input
                      id="gardener-specialties"
                      type="text"
                      value={specialtiesText}
                      onChange={(e) => setSpecialtiesText(e.target.value)}
                      placeholder="Home Gardening, Pruning"
                      className="w-full px-3.5 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Availability &amp; Pricing</span>
                </button>
              </form>
            </div>
          )}

          {(activeTab === 'overview' || activeTab === 'requests') && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Pending Service Requests (Accept / Reject)
              </h2>
              <DashboardTable
                columns={bookingColumns}
                data={dashboardData?.bookings || []}
                emptyTitle="No pending booking requests"
                emptyDescription="Customer service requests will appear here with Accept and Reject controls once the service booking module is connected."
              />
            </div>
          )}

          {(activeTab === 'overview' || activeTab === 'history') && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Service History
              </h2>
              <DashboardTable
                columns={historyColumns}
                data={dashboardData?.history || []}
                emptyTitle="No completed services yet"
                emptyDescription="Your completed gardening visits and earnings breakdown will appear here."
              />
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

export default GardenerDashboard;

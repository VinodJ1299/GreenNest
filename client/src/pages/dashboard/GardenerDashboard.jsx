import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  CheckCircle2,
  IndianRupee,
  SlidersHorizontal,
  History,
  Wrench,
  Plus,
  Edit3,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardTable from '../../components/dashboard/DashboardTable';
import { useAuth } from '../../context/AuthContext';
import {
  fetchGardenerDashboard,
  updateGardenerSettings,
} from '../../services/dashboardService';
import {
  createGardenerService,
  updateGardenerService,
  deactivateGardenerService,
} from '../../services/serviceService';
import { updateGardenerBookingStatus } from '../../services/bookingService';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'requests', label: 'Booking Requests', icon: Clock },
  { id: 'services', label: 'My Services', icon: Wrench },
  { id: 'availability', label: 'Availability & Pricing', icon: SlidersHorizontal },
  { id: 'history', label: 'Service History', icon: History },
];

const SERVICE_CATEGORIES = [
  'Home Gardening',
  'Lawn Maintenance',
  'Plant Care',
  'Pruning Services',
];

const EMPTY_SERVICE_FORM = {
  name: '',
  category: 'Home Gardening',
  price: '',
  pricingType: 'fixed',
  duration: '2 hours',
  description: '',
  imageUrl: '',
  isActive: true,
};

function GardenerDashboard() {
  const { user } = useAuth();
  const isApprovedGardener = Boolean(user?.role === 'gardener' && user?.isApproved);

  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isAvailable, setIsAvailable] = useState(true);
  const [hourlyRate, setHourlyRate] = useState('499');
  const [specialtiesText, setSpecialtiesText] = useState(
    'Home Gardening, Plant Care'
  );
  const [savingSettings, setSavingSettings] = useState(false);

  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);
  const [savingService, setSavingService] = useState(false);

  const [feedback, setFeedback] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (!isApprovedGardener) {
      setLoading(false);
      return;
    }
    try {
      const data = await fetchGardenerDashboard();
      setDashboardData(data);
      if (data?.gardenerProfile) {
        setIsAvailable(Boolean(data.gardenerProfile.isAvailable));
        setHourlyRate(String(data.gardenerProfile.hourlyRate ?? 499));
        setSpecialtiesText(
          (data.gardenerProfile.specialties || []).join(', ')
        );
      }
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load gardener dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [isApprovedGardener]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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

    setSavingSettings(true);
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
      setSavingSettings(false);
    }
  };

  const openAddService = () => {
    setEditingServiceId(null);
    setServiceForm(EMPTY_SERVICE_FORM);
    setShowServiceForm(true);
    setFeedback(null);
  };

  const openEditService = (srv) => {
    setEditingServiceId(srv._id);
    setServiceForm({
      name: srv.name,
      category: srv.category,
      price: String(srv.price),
      pricingType: srv.pricingType || 'fixed',
      duration: srv.duration || '2 hours',
      description: srv.description || '',
      imageUrl: srv.imageUrl || '',
      isActive: srv.isActive,
    });
    setShowServiceForm(true);
    setFeedback(null);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (serviceForm.name.trim().length < 2) {
      setFeedback({
        type: 'error',
        text: 'Service name must be at least 2 characters.',
      });
      return;
    }
    if (serviceForm.description.trim().length < 10) {
      setFeedback({
        type: 'error',
        text: 'Description must be at least 10 characters.',
      });
      return;
    }
    if (Number(serviceForm.price) < 1) {
      setFeedback({ type: 'error', text: 'Price must be at least ₹1.' });
      return;
    }

    setSavingService(true);
    try {
      const payload = {
        name: serviceForm.name.trim(),
        category: serviceForm.category,
        price: Number(serviceForm.price),
        pricingType: serviceForm.pricingType,
        duration: serviceForm.duration.trim(),
        description: serviceForm.description.trim(),
        imageUrl: serviceForm.imageUrl.trim(),
        isActive: serviceForm.isActive,
      };

      if (editingServiceId) {
        await updateGardenerService(editingServiceId, payload);
        setFeedback({ type: 'success', text: 'Service updated.' });
      } else {
        await createGardenerService(payload);
        setFeedback({ type: 'success', text: 'Service created.' });
      }
      setShowServiceForm(false);
      setEditingServiceId(null);
      setServiceForm(EMPTY_SERVICE_FORM);
      await loadDashboard();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to save service.',
      });
    } finally {
      setSavingService(false);
    }
  };

  const handleDeactivateService = async (id) => {
    setFeedback(null);
    try {
      const res = await deactivateGardenerService(id);
      setFeedback({ type: 'success', text: res.message });
      await loadDashboard();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to deactivate service.',
      });
    }
  };

  const handleReactivateService = async (id) => {
    setFeedback(null);
    try {
      await updateGardenerService(id, { isActive: true });
      setFeedback({ type: 'success', text: 'Service reactivated.' });
      await loadDashboard();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to reactivate service.',
      });
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    setFeedback(null);
    try {
      const res = await updateGardenerBookingStatus(bookingId, status);
      setFeedback({ type: 'success', text: res.message });
      await loadDashboard();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update booking status.',
      });
    }
  };

  const stats = dashboardData?.stats || {
    totalRequests: 0,
    upcomingBookings: 0,
    pendingRequests: 0,
    confirmedBookings: 0,
    completedServices: 0,
    totalEarnings: 0,
  };

  const bookingColumns = [
    { key: 'bookingNumber', label: 'Booking #' },
    { key: 'serviceName', label: 'Service' },
    {
      key: 'customer',
      label: 'Customer & Address',
      render: (row) => (
        <div>
          <span className="font-medium text-forest block">
            {row.customer?.name || 'Customer'}
            {row.customer?.phone ? ` (${row.customer.phone})` : ''}
          </span>
          <span className="text-xs text-ink/60">
            {row.address}, {row.city}
          </span>
        </div>
      ),
    },
    {
      key: 'scheduledDate',
      label: 'Date & Time',
      render: (row) => `${row.scheduledDate} · ${row.scheduledTime}`,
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
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {row.bookingStatus === 'Pending' && (
            <>
              <button
                type="button"
                onClick={() => handleBookingStatus(row._id, 'Confirmed')}
                className="px-2.5 py-1 rounded bg-forest text-white text-xs font-medium hover:bg-leaf"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => handleBookingStatus(row._id, 'Rejected')}
                className="px-2.5 py-1 rounded border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
              >
                Reject
              </button>
            </>
          )}
          {row.bookingStatus === 'Confirmed' && (
            <button
              type="button"
              onClick={() => handleBookingStatus(row._id, 'Completed')}
              className="px-2.5 py-1 rounded bg-leaf text-white text-xs font-medium hover:bg-forest"
            >
              Mark Completed
            </button>
          )}
          {['Completed', 'Rejected', 'Cancelled'].includes(
            row.bookingStatus
          ) && <span className="text-xs text-ink/50">Closed</span>}
        </div>
      ),
    },
  ];

  const serviceColumns = [
    { key: 'name', label: 'Service' },
    { key: 'category', label: 'Category' },
    {
      key: 'price',
      label: 'Price',
      render: (row) =>
        `₹${Number(row.price).toLocaleString('en-IN')} (${row.pricingType})`,
    },
    { key: 'duration', label: 'Duration' },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            row.isActive
              ? 'bg-emerald-50 text-leaf border border-emerald-200'
              : 'bg-slate-100 text-ink/60'
          }`}
        >
          {row.isActive ? 'Active' : 'Inactive'}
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
            onClick={() => openEditService(row)}
            aria-label={`Edit ${row.name}`}
            className="p-1.5 rounded-md border border-sage/50 text-forest hover:bg-cream"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          {row.isActive ? (
            <button
              type="button"
              onClick={() => handleDeactivateService(row._id)}
              aria-label={`Deactivate ${row.name}`}
              className="px-2.5 py-1 rounded-md border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
            >
              Deactivate
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleReactivateService(row._id)}
              aria-label={`Reactivate ${row.name}`}
              className="px-2.5 py-1 rounded-md border border-sage/60 text-forest text-xs font-medium hover:bg-cream"
            >
              Reactivate
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Gardener Dashboard"
      subtitle="Manage your gardening services, appointment requests, and availability"
      roleLabel="Approved Gardener"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {!isApprovedGardener ? (
        <div className="bg-white border border-amber-200 rounded-xl p-8 text-center space-y-3">
          <Clock className="w-8 h-8 text-amber-700 mx-auto" />
          <h2 className="text-xl font-semibold text-forest">
            Gardener Account Pending Admin Approval
          </h2>
          <p className="text-sm text-ink/75 max-w-md mx-auto">
            Your gardener account must be approved by an administrator before
            you can create services or manage bookings.
          </p>
        </div>
      ) : loading ? (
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard
                label="Total Requests"
                value={stats.totalRequests}
                icon={CalendarCheck}
              />
              <StatCard
                label="Pending Requests"
                value={stats.pendingRequests}
                icon={Clock}
              />
              <StatCard
                label="Confirmed Bookings"
                value={stats.confirmedBookings}
                icon={CalendarCheck}
              />
              <StatCard
                label="Completed Services"
                value={stats.completedServices}
                icon={CheckCircle2}
              />
              <StatCard
                label="Earnings Overview"
                value={`₹${stats.totalEarnings.toLocaleString('en-IN')}`}
                subtitle={`Base rate: ₹${Number(hourlyRate || 0).toLocaleString('en-IN')}`}
                icon={IndianRupee}
              />
            </div>
          )}

          {/* Service Management */}
          {(activeTab === 'overview' || activeTab === 'services') && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-forest">
                    Service Management
                  </h2>
                  <p className="text-xs text-ink/65">
                    Active services appear publicly on the GreenNest Services
                    page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddService}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Service</span>
                </button>
              </div>

              {showServiceForm && (
                <div className="bg-white border border-sage/40 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-forest">
                      {editingServiceId
                        ? 'Edit Gardening Service'
                        : 'Create Gardening Service'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowServiceForm(false)}
                      className="text-xs text-ink/60 hover:text-forest"
                    >
                      Close
                    </button>
                  </div>

                  <form
                    onSubmit={handleSaveService}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Service Name
                      </label>
                      <input
                        type="text"
                        value={serviceForm.name}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            name: e.target.value,
                          }))
                        }
                        placeholder="e.g. Balcony Garden Makeover"
                        required
                        className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Category
                      </label>
                      <select
                        value={serviceForm.category}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            category: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      >
                        {SERVICE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Price (INR)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={serviceForm.price}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            price: e.target.value,
                          }))
                        }
                        placeholder="999"
                        required
                        className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-forest mb-1">
                          Pricing Type
                        </label>
                        <select
                          value={serviceForm.pricingType}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              pricingType: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                        >
                          <option value="fixed">Fixed</option>
                          <option value="hourly">Hourly</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest mb-1">
                          Duration
                        </label>
                        <input
                          type="text"
                          value={serviceForm.duration}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              duration: e.target.value,
                            }))
                          }
                          placeholder="2 hours"
                          required
                          className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Image URL (optional)
                      </label>
                      <input
                        type="url"
                        value={serviceForm.imageUrl}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            imageUrl: e.target.value,
                          }))
                        }
                        placeholder="https://example.com/service.jpg"
                        className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={serviceForm.description}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Describe what is included in this service (min 10 chars)..."
                        required
                        className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between pt-2">
                      <label className="inline-flex items-center gap-2 text-sm text-forest cursor-pointer">
                        <input
                          type="checkbox"
                          checked={serviceForm.isActive}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              isActive: e.target.checked,
                            }))
                          }
                          className="rounded border-sage text-forest"
                        />
                        <span>Active listing</span>
                      </label>

                      <button
                        type="submit"
                        disabled={savingService}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60"
                      >
                        {savingService && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        <span>
                          {editingServiceId ? 'Update Service' : 'Save Service'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <DashboardTable
                columns={serviceColumns}
                data={dashboardData?.services || []}
                emptyTitle="No services added yet"
                emptyDescription="Create your first gardening service so customers can book your visits."
              />
            </div>
          )}

          {/* Availability & Pricing */}
          {(activeTab === 'overview' || activeTab === 'availability') && (
            <div className="bg-white border border-sage/35 rounded-xl p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-forest">
                  Availability &amp; Base Pricing
                </h2>
                <p className="text-xs text-ink/65 mt-1">
                  Toggling availability off prevents new customer bookings.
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
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60 transition-colors"
                >
                  {savingSettings && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span>Save Availability &amp; Pricing</span>
                </button>
              </form>
            </div>
          )}

          {/* Booking Requests & Appointments */}
          {(activeTab === 'overview' || activeTab === 'requests') && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Booking Requests &amp; Appointments
              </h2>
              <DashboardTable
                columns={bookingColumns}
                data={dashboardData?.bookings || []}
                emptyTitle="No booking requests yet"
                emptyDescription="Customer service bookings will appear here with Accept, Reject, and Complete controls."
              />
            </div>
          )}

          {/* Service History */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Service History
              </h2>
              <DashboardTable
                columns={bookingColumns}
                data={dashboardData?.history || []}
                emptyTitle="No completed or closed services yet"
                emptyDescription="Completed, rejected, or cancelled visits will appear here."
              />
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

export default GardenerDashboard;

import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Package,
  ShoppingCart,
  Calendar,
  IndianRupee,
  Loader2,
  AlertCircle,
  RotateCcw,
  Info,
} from 'lucide-react';
import { fetchAllAnalytics } from '../../services/analyticsService';
import AnalyticsStatCard from './AnalyticsStatCard';
import AnalyticsSection from './AnalyticsSection';
import AnalyticsChart from './AnalyticsChart';
import DateRangeFilter from './DateRangeFilter';

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function getDefault30DayRange() {
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 29);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

function AdminAnalyticsPanel() {
  const [activePreset, setActivePreset] = useState('30d');
  const [dateRange, setDateRange] = useState(getDefault30DayRange);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async (range) => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchAllAnalytics(range);
      setData(result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load business analytics right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(dateRange);
  }, [loadAnalytics, dateRange]);

  const handleDateFilterApply = (presetId, nextRange) => {
    setActivePreset(presetId);
    setDateRange(nextRange);
  };

  if (loading && !data) {
    return (
      <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
        <Loader2 className="w-5 h-5 animate-spin text-leaf" />
        <span className="text-sm font-medium">
          Calculating platform analytics from MongoDB...
        </span>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-3">
        <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
        <p className="text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => loadAnalytics(dateRange)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-forest text-white text-xs font-medium hover:bg-leaf"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const overview = data?.overview || {};
  const revenue = data?.revenue || {};
  const orders = data?.orders || {};
  const customers = data?.customers || {};
  const products = data?.products || {};
  const services = data?.services || {};

  const userDistributionData = [
    { label: 'Customers', value: overview.totalCustomers || 0 },
    { label: 'Vendors', value: overview.totalVendors || 0 },
    { label: 'Gardeners', value: overview.totalGardeners || 0 },
    { label: 'Admins', value: overview.totalAdmins || 0 },
  ];

  const monthlyRevenueData = (revenue.monthlyRevenue || []).map((m) => ({
    label: m.month,
    value: m.grossOrderValue,
    secondaryValue: m.deliveredRevenue,
  }));

  const monthlyOrderTrendData = (orders.monthlyTrends || []).map((m) => ({
    label: m.month,
    value: m.total,
    secondaryValue: m.delivered,
  }));

  const newCustomerTrendData = (customers.newCustomersByMonth || []).map((m) => ({
    label: m.month,
    value: m.count,
  }));

  const categoryData = (products.categoryDistribution || []).map((c) => ({
    label: c.category,
    value: c.count,
  }));

  const bookingStatusData = (services.statusBreakdown || []).map((s) => ({
    label: s.label,
    value: s.count,
  }));

  const monthlyBookingTrendData = (services.monthlyTrends || []).map((m) => ({
    label: m.month,
    value: m.total,
    secondaryValue: m.completed,
  }));

  return (
    <div className="space-y-6">
      <DateRangeFilter
        activePreset={activePreset}
        dateRange={dateRange}
        onApply={handleDateFilterApply}
      />

      {loading && (
        <div className="flex items-center gap-2 text-xs text-forest bg-cream border border-sage/35 rounded-lg px-4 py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Refreshing analytics for {dateRange.startDate} to {dateRange.endDate}...</span>
        </div>
      )}

      {/* Section 1: Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AnalyticsStatCard
          label="Total Users"
          value={overview.totalUsers ?? 0}
          subtitle={`${overview.totalCustomers ?? 0} customers · ${overview.totalVendors ?? 0} vendors`}
          icon={Users}
        />
        <AnalyticsStatCard
          label="Total Products"
          value={overview.totalProducts ?? 0}
          subtitle={`${overview.activeProducts ?? 0} active · ${products.outOfStockProducts ?? 0} out of stock`}
          icon={Package}
        />
        <AnalyticsStatCard
          label="Period Orders"
          value={orders.totalOrders ?? 0}
          subtitle={`${orders.deliveredOrders ?? 0} delivered · ${orders.cancelledOrders ?? 0} cancelled`}
          icon={ShoppingCart}
        />
        <AnalyticsStatCard
          label="Period Bookings"
          value={services.totalBookings ?? 0}
          subtitle={`${services.completedBookings ?? 0} completed · ${services.pendingBookings ?? 0} pending`}
          icon={Calendar}
        />
        <AnalyticsStatCard
          label="Gross Order Value"
          value={formatInr(revenue.grossOrderValue)}
          subtitle={`Delivered: ${formatInr(revenue.deliveredRevenue)} · Paid: ${formatInr(revenue.collectedRevenue)}`}
          badge={`Avg ${formatInr(revenue.averageOrderValue)}`}
          icon={IndianRupee}
        />
      </div>

      {revenue.definitionNote && (
        <div className="bg-cream border border-sage/40 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-forest">
          <Info className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
          <p>{revenue.definitionNote}</p>
        </div>
      )}

      {/* Section 2: Revenue and Sales */}
      <AnalyticsSection
        title="Revenue & Order Trends"
        description="Non-cancelled gross order value compared against delivered order revenue and monthly order volume."
        badge={`${revenue.nonCancelledOrderCount ?? 0} Non-Cancelled Orders`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnalyticsChart
            title="Monthly Revenue (INR)"
            subtitle="Gross order value vs. delivered order value"
            type="bar"
            data={monthlyRevenueData}
            primaryLabel="Gross Order Value"
            secondaryLabel="Delivered Revenue"
            valueFormatter={formatInr}
          />
          <AnalyticsChart
            title="Monthly Order Volume"
            subtitle="Total placed orders vs. delivered orders"
            type="bar"
            data={monthlyOrderTrendData}
            primaryLabel="Total Orders"
            secondaryLabel="Delivered"
          />
        </div>
      </AnalyticsSection>

      {/* Section 3: Platform Users */}
      <AnalyticsSection
        title="Platform Users & Customer Growth"
        description="Role breakdown across GreenNest and monthly customer registrations."
        badge={`${customers.activeCustomers ?? 0} Active Customers`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnalyticsChart
            title="User Role Distribution"
            subtitle="All registered platform accounts"
            type="horizontal"
            data={userDistributionData}
            primaryLabel="Accounts"
          />
          <AnalyticsChart
            title="New Customer Registrations"
            subtitle="Customers registered within selected period"
            type="line"
            data={newCustomerTrendData}
            primaryLabel="New Customers"
          />
        </div>

        {(customers.topCustomers || []).length > 0 && (
          <div className="border border-sage/30 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-forest mb-3">
              Top Customers (Non-Cancelled Orders)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-sage/25 text-ink/60 uppercase">
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Orders</th>
                    <th className="py-2">Total Order Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage/20">
                  {customers.topCustomers.map((c) => (
                    <tr key={c.customerId}>
                      <td className="py-2 pr-4 font-medium text-forest">
                        {c.name}
                      </td>
                      <td className="py-2 pr-4">{c.orderCount}</td>
                      <td className="py-2 font-semibold text-forest">
                        {formatInr(c.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </AnalyticsSection>

      {/* Section 4: Product Performance */}
      <AnalyticsSection
        title="Product Performance"
        description="Category distribution and top-selling nursery items calculated from actual order items."
        badge={`${products.outOfStockProducts ?? 0} Out of Stock`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnalyticsChart
            title="Product Category Distribution"
            subtitle={`${products.activeProducts ?? 0} active / ${products.inactiveProducts ?? 0} inactive products`}
            type="horizontal"
            data={categoryData}
            primaryLabel="Products"
          />

          <div className="border border-sage/30 rounded-xl p-5 bg-white space-y-3">
            <h4 className="text-sm font-semibold text-forest">
              Top-Selling Products
            </h4>
            {(products.topSellingProducts || []).length === 0 ? (
              <p className="text-xs text-ink/65 py-6 text-center">
                No product sales recorded in this reporting period.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-sage/25 text-ink/60 uppercase">
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Units Sold</th>
                      <th className="py-2">Gross Sales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sage/20">
                    {products.topSellingProducts.map((p) => (
                      <tr key={p.productId}>
                        <td className="py-2 pr-3 font-medium text-forest">
                          {p.name}
                        </td>
                        <td className="py-2 pr-3">{p.unitsSold}</td>
                        <td className="py-2 font-semibold text-forest">
                          {formatInr(p.grossSales)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </AnalyticsSection>

      {/* Section 5: Gardening Services */}
      <AnalyticsSection
        title="Gardening Services & Bookings"
        description="Booking lifecycle distribution, monthly demand, and most-booked services."
        badge={`${services.activeServices ?? 0} Active Services`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnalyticsChart
            title="Booking Status Distribution"
            subtitle="Bookings within selected period"
            type="horizontal"
            data={bookingStatusData}
            primaryLabel="Bookings"
          />
          <AnalyticsChart
            title="Monthly Booking Trends"
            subtitle="Total bookings vs. completed visits"
            type="bar"
            data={monthlyBookingTrendData}
            primaryLabel="Total Bookings"
            secondaryLabel="Completed"
          />
        </div>

        {(services.mostBookedServices || []).length > 0 && (
          <div className="border border-sage/30 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-forest mb-3">
              Most-Booked Gardening Services
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-sage/25 text-ink/60 uppercase">
                    <th className="py-2 pr-4">Service</th>
                    <th className="py-2 pr-4">Bookings</th>
                    <th className="py-2 pr-4">Completed</th>
                    <th className="py-2">Estimated Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage/20">
                  {services.mostBookedServices.map((s) => (
                    <tr key={s.serviceId}>
                      <td className="py-2 pr-4 font-medium text-forest">
                        {s.name}
                      </td>
                      <td className="py-2 pr-4">{s.bookingCount}</td>
                      <td className="py-2 pr-4">{s.completedCount}</td>
                      <td className="py-2 font-semibold text-forest">
                        {formatInr(s.estimatedValue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </AnalyticsSection>

      {/* Section 6: Recent Platform Activity */}
      <AnalyticsSection
        title="Recent Platform Activity"
        description="Latest orders and gardening service bookings within the reporting period."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="border border-sage/30 rounded-xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-forest">Recent Orders</h4>
            {(orders.recentOrders || []).length === 0 ? (
              <p className="text-xs text-ink/65 py-4">
                No recent orders in this period.
              </p>
            ) : (
              <div className="divide-y divide-sage/20 text-xs">
                {orders.recentOrders.map((o) => (
                  <div
                    key={o.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-forest">
                        {o.orderNumber}
                      </p>
                      <p className="text-ink/65">{o.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-forest">
                        {formatInr(o.totalAmount)}
                      </p>
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] bg-cream border border-sage/40 text-forest">
                        {o.orderStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-sage/30 rounded-xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-forest">
              Recent Service Bookings
            </h4>
            {(services.recentBookings || []).length === 0 ? (
              <p className="text-xs text-ink/65 py-4">
                No recent bookings in this period.
              </p>
            ) : (
              <div className="divide-y divide-sage/20 text-xs">
                {services.recentBookings.map((b) => (
                  <div
                    key={b.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-forest">
                        {b.serviceName}
                      </p>
                      <p className="text-ink/65">
                        {b.customerName} · {b.scheduledDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-forest">
                        {formatInr(b.price)}
                      </p>
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] bg-cream border border-sage/40 text-forest">
                        {b.bookingStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </AnalyticsSection>
    </div>
  );
}

export default AdminAnalyticsPanel;

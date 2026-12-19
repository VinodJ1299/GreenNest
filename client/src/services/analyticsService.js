import api from './api';

function buildParams(dateRange) {
  const params = {};
  if (dateRange?.startDate) params.startDate = dateRange.startDate;
  if (dateRange?.endDate) params.endDate = dateRange.endDate;
  return params;
}

export async function fetchAnalyticsOverview(dateRange) {
  const { data } = await api.get('/analytics/overview', {
    params: buildParams(dateRange),
  });
  return data;
}

export async function fetchRevenueAnalytics(dateRange) {
  const { data } = await api.get('/analytics/revenue', {
    params: buildParams(dateRange),
  });
  return data;
}

export async function fetchOrderAnalytics(dateRange) {
  const { data } = await api.get('/analytics/orders', {
    params: buildParams(dateRange),
  });
  return data;
}

export async function fetchCustomerAnalytics(dateRange) {
  const { data } = await api.get('/analytics/customers', {
    params: buildParams(dateRange),
  });
  return data;
}

export async function fetchProductAnalytics(dateRange) {
  const { data } = await api.get('/analytics/products', {
    params: buildParams(dateRange),
  });
  return data;
}

export async function fetchServiceAnalytics(dateRange) {
  const { data } = await api.get('/analytics/services', {
    params: buildParams(dateRange),
  });
  return data;
}

export async function fetchAllAnalytics(dateRange) {
  const [overview, revenue, orders, customers, products, services] =
    await Promise.all([
      fetchAnalyticsOverview(dateRange),
      fetchRevenueAnalytics(dateRange),
      fetchOrderAnalytics(dateRange),
      fetchCustomerAnalytics(dateRange),
      fetchProductAnalytics(dateRange),
      fetchServiceAnalytics(dateRange),
    ]);

  return {
    dateRange: revenue.dateRange || overview.dateRange,
    overview: overview.overview,
    revenue: revenue.revenue,
    orders: orders.orders,
    customers: customers.customers,
    products: products.products,
    services: services.services,
  };
}

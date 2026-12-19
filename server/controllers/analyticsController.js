import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import GardeningService from '../models/GardeningService.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';

/**
 * Parse and validate optional startDate and endDate query parameters.
 * Defaults to the last 365 days (inclusive of today) when omitted.
 */
function parseDateRange(query) {
  const { startDate, endDate } = query || {};
  const now = new Date();
  const defaultEnd = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999)
  );
  const defaultStart = new Date(defaultEnd);
  defaultStart.setUTCDate(defaultStart.getUTCDate() - 364);
  defaultStart.setUTCHours(0, 0, 0, 0);

  let start = defaultStart;
  let end = defaultEnd;
  let isDefault = true;

  if (startDate) {
    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      return { error: 'Invalid startDate format. Use YYYY-MM-DD.' };
    }
    parsedStart.setUTCHours(0, 0, 0, 0);
    start = parsedStart;
    isDefault = false;
  }

  if (endDate) {
    const parsedEnd = new Date(endDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      return { error: 'Invalid endDate format. Use YYYY-MM-DD.' };
    }
    parsedEnd.setUTCHours(23, 59, 59, 999);
    end = parsedEnd;
    isDefault = false;
  }

  if (start > end) {
    return { error: 'endDate cannot be earlier than startDate.' };
  }

  return {
    start,
    end,
    isDefault,
    formatted: {
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      isDefault,
    },
  };
}

/**
 * GET /api/analytics/overview
 * Platform-wide snapshot counts + optional date-filtered activity summary.
 */
export const getAnalyticsOverview = async (req, res, next) => {
  try {
    const range = parseDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ status: 'error', message: range.error });
    }

    const [
      userRoleCounts,
      pendingVendors,
      pendingGardeners,
      totalProducts,
      activeProducts,
      totalOrders,
      totalBookings,
      totalReviews,
      publishedReviews,
      pendingReviewModeration,
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.countDocuments({ role: 'vendor', isApproved: false }),
      User.countDocuments({ role: 'gardener', isApproved: false }),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Booking.countDocuments(),
      Review.countDocuments(),
      Review.countDocuments({ isPublished: true }),
      Review.countDocuments({ isPublished: false }),
    ]);

    const roleMap = { customer: 0, vendor: 0, gardener: 0, admin: 0 };
    for (const row of userRoleCounts) {
      if (row._id in roleMap) {
        roleMap[row._id] = row.count;
      }
    }
    const totalUsers =
      roleMap.customer + roleMap.vendor + roleMap.gardener + roleMap.admin;

    return res.status(200).json({
      status: 'success',
      dateRange: range.formatted,
      overview: {
        totalUsers,
        totalCustomers: roleMap.customer,
        totalVendors: roleMap.vendor,
        totalGardeners: roleMap.gardener,
        totalAdmins: roleMap.admin,
        pendingVendorApprovals: pendingVendors,
        pendingGardenerApprovals: pendingGardeners,
        totalProducts,
        activeProducts,
        totalOrders,
        totalBookings,
        totalReviews,
        publishedReviews,
        pendingReviewModeration,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/revenue
 * Distinguishes gross non-cancelled order value, delivered order revenue,
 * and explicitly Paid revenue (never treating pending COD as collected cash).
 */
export const getRevenueAnalytics = async (req, res, next) => {
  try {
    const range = parseDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ status: 'error', message: range.error });
    }

    const dateMatch = {
      createdAt: { $gte: range.start, $lte: range.end },
    };

    const [totalsAgg, monthlyAgg] = await Promise.all([
      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: null,
            nonCancelledOrderCount: {
              $sum: { $cond: [{ $ne: ['$orderStatus', 'Cancelled'] }, 1, 0] },
            },
            grossOrderValue: {
              $sum: {
                $cond: [{ $ne: ['$orderStatus', 'Cancelled'] }, '$totalAmount', 0],
              },
            },
            deliveredOrderCount: {
              $sum: { $cond: [{ $eq: ['$orderStatus', 'Delivered'] }, 1, 0] },
            },
            deliveredRevenue: {
              $sum: {
                $cond: [{ $eq: ['$orderStatus', 'Delivered'] }, '$totalAmount', 0],
              },
            },
            collectedRevenue: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ['$orderStatus', 'Cancelled'] },
                      { $eq: ['$paymentStatus', 'Paid'] },
                    ],
                  },
                  '$totalAmount',
                  0,
                ],
              },
            },
          },
        },
      ]),
      Order.aggregate([
        {
          $match: {
            ...dateMatch,
            orderStatus: { $ne: 'Cancelled' },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            grossOrderValue: { $sum: '$totalAmount' },
            deliveredRevenue: {
              $sum: {
                $cond: [{ $eq: ['$orderStatus', 'Delivered'] }, '$totalAmount', 0],
              },
            },
            collectedRevenue: {
              $sum: {
                $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0],
              },
            },
            orderCount: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const t = totalsAgg[0] || {
      nonCancelledOrderCount: 0,
      grossOrderValue: 0,
      deliveredOrderCount: 0,
      deliveredRevenue: 0,
      collectedRevenue: 0,
    };

    const averageOrderValue =
      t.nonCancelledOrderCount > 0
        ? Math.round((t.grossOrderValue / t.nonCancelledOrderCount) * 100) / 100
        : 0;

    const monthlyRevenue = monthlyAgg.map((m) => ({
      month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
      grossOrderValue: Math.round(m.grossOrderValue * 100) / 100,
      deliveredRevenue: Math.round(m.deliveredRevenue * 100) / 100,
      collectedRevenue: Math.round(m.collectedRevenue * 100) / 100,
      orderCount: m.orderCount,
    }));

    return res.status(200).json({
      status: 'success',
      dateRange: range.formatted,
      revenue: {
        grossOrderValue: Math.round(t.grossOrderValue * 100) / 100,
        deliveredRevenue: Math.round(t.deliveredRevenue * 100) / 100,
        collectedRevenue: Math.round(t.collectedRevenue * 100) / 100,
        nonCancelledOrderCount: t.nonCancelledOrderCount,
        deliveredOrderCount: t.deliveredOrderCount,
        averageOrderValue,
        monthlyRevenue,
        definitionNote:
          'Gross Order Value includes all non-cancelled orders. Delivered Revenue includes orders marked Delivered. Collected Revenue includes only non-cancelled orders with paymentStatus = Paid (COD orders remain Pending until marked Paid).',
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/orders
 */
export const getOrderAnalytics = async (req, res, next) => {
  try {
    const range = parseDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ status: 'error', message: range.error });
    }

    const dateMatch = {
      createdAt: { $gte: range.start, $lte: range.end },
    };

    const [statusCounts, monthlyTrends, recentOrders] = await Promise.all([
      Order.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            total: { $sum: 1 },
            delivered: {
              $sum: { $cond: [{ $eq: ['$orderStatus', 'Delivered'] }, 1, 0] },
            },
            cancelled: {
              $sum: { $cond: [{ $eq: ['$orderStatus', 'Cancelled'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Order.find(dateMatch)
        .select('orderNumber totalAmount orderStatus paymentMethod paymentStatus createdAt customer')
        .populate('customer', 'name')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const statusMap = {
      Pending: 0,
      Confirmed: 0,
      Processing: 0, // Not used in current Order schema; kept at 0 for API completeness
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    let totalOrders = 0;
    for (const row of statusCounts) {
      totalOrders += row.count;
      if (row._id in statusMap) {
        statusMap[row._id] = row.count;
      }
    }

    return res.status(200).json({
      status: 'success',
      dateRange: range.formatted,
      orders: {
        totalOrders,
        pendingOrders: statusMap.Pending,
        confirmedOrders: statusMap.Confirmed,
        processingOrders: statusMap.Processing,
        shippedOrders: statusMap.Shipped,
        deliveredOrders: statusMap.Delivered,
        cancelledOrders: statusMap.Cancelled,
        statusBreakdown: [
          { label: 'Pending', count: statusMap.Pending },
          { label: 'Confirmed', count: statusMap.Confirmed },
          { label: 'Shipped', count: statusMap.Shipped },
          { label: 'Delivered', count: statusMap.Delivered },
          { label: 'Cancelled', count: statusMap.Cancelled },
        ],
        monthlyTrends: monthlyTrends.map((m) => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          total: m.total,
          delivered: m.delivered,
          cancelled: m.cancelled,
        })),
        recentOrders: recentOrders.map((o) => ({
          id: o._id,
          orderNumber: o.orderNumber,
          customerName: o.customer?.name || 'Customer',
          totalAmount: o.totalAmount,
          orderStatus: o.orderStatus,
          paymentStatus: o.paymentStatus,
          createdAt: o.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/customers
 */
export const getCustomerAnalytics = async (req, res, next) => {
  try {
    const range = parseDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ status: 'error', message: range.error });
    }

    const [totalCustomers, activeCustomers, newByMonth, topCustomers] =
      await Promise.all([
        User.countDocuments({ role: 'customer' }),
        User.countDocuments({ role: 'customer', isActive: true }),
        User.aggregate([
          {
            $match: {
              role: 'customer',
              createdAt: { $gte: range.start, $lte: range.end },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),
        Order.aggregate([
          {
            $match: {
              createdAt: { $gte: range.start, $lte: range.end },
              orderStatus: { $ne: 'Cancelled' },
            },
          },
          {
            $group: {
              _id: '$customer',
              orderCount: { $sum: 1 },
              totalSpent: { $sum: '$totalAmount' },
            },
          },
          { $sort: { totalSpent: -1, orderCount: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: 'users',
              localField: '_id',
              foreignField: '_id',
              as: 'user',
            },
          },
          { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 0,
              customerId: '$_id',
              name: { $ifNull: ['$user.name', 'Customer'] },
              orderCount: 1,
              totalSpent: { $round: ['$totalSpent', 2] },
            },
          },
        ]),
      ]);

    return res.status(200).json({
      status: 'success',
      dateRange: range.formatted,
      customers: {
        totalCustomers,
        activeCustomers,
        newCustomersByMonth: newByMonth.map((m) => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          count: m.count,
        })),
        topCustomers,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/products
 */
export const getProductAnalytics = async (req, res, next) => {
  try {
    const range = parseDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ status: 'error', message: range.error });
    }

    const [
      totalProducts,
      activeProducts,
      outOfStockProducts,
      categoryDistribution,
      topSellingProducts,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ stock: { $lte: 0 } }),
      Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            activeCount: { $sum: { $cond: ['$isActive', 1, 0] } },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: range.start, $lte: range.end },
            orderStatus: { $ne: 'Cancelled' },
          },
        },
        { $unwind: '$items' },
        {
          $match: {
            'items.itemStatus': { $ne: 'Cancelled' },
          },
        },
        {
          $group: {
            _id: '$items.product',
            productName: { $first: '$items.productName' },
            unitsSold: { $sum: '$items.quantity' },
            grossSales: { $sum: '$items.subtotal' },
          },
        },
        { $sort: { unitsSold: -1, grossSales: -1 } },
        { $limit: 6 },
      ]),
    ]);

    return res.status(200).json({
      status: 'success',
      dateRange: range.formatted,
      products: {
        totalProducts,
        activeProducts,
        inactiveProducts: totalProducts - activeProducts,
        outOfStockProducts,
        categoryDistribution: categoryDistribution.map((c) => ({
          category: c._id,
          count: c.count,
          activeCount: c.activeCount,
        })),
        topSellingProducts: topSellingProducts.map((p) => ({
          productId: p._id,
          name: p.productName,
          unitsSold: p.unitsSold,
          grossSales: Math.round(p.grossSales * 100) / 100,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/services
 */
export const getServiceAnalytics = async (req, res, next) => {
  try {
    const range = parseDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ status: 'error', message: range.error });
    }

    const dateMatch = {
      createdAt: { $gte: range.start, $lte: range.end },
    };

    const [
      totalServices,
      activeServices,
      bookingStatusAgg,
      mostBookedServices,
      monthlyBookings,
      recentBookings,
    ] = await Promise.all([
      GardeningService.countDocuments(),
      GardeningService.countDocuments({ isActive: true }),
      Booking.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$bookingStatus', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        {
          $match: {
            ...dateMatch,
            bookingStatus: { $nin: ['Cancelled', 'Rejected'] },
          },
        },
        {
          $group: {
            _id: '$service',
            serviceName: { $first: '$serviceName' },
            bookingCount: { $sum: 1 },
            completedCount: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'Completed'] }, 1, 0] },
            },
            estimatedValue: { $sum: '$price' },
          },
        },
        { $sort: { bookingCount: -1, completedCount: -1 } },
        { $limit: 6 },
      ]),
      Booking.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'Completed'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Booking.find(dateMatch)
        .select('bookingNumber serviceName bookingStatus scheduledDate scheduledTime price createdAt customer')
        .populate('customer', 'name')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const statusMap = {
      Pending: 0,
      Confirmed: 0,
      Completed: 0,
      Rejected: 0,
      Cancelled: 0,
    };
    let totalBookings = 0;
    for (const row of bookingStatusAgg) {
      totalBookings += row.count;
      if (row._id in statusMap) {
        statusMap[row._id] = row.count;
      }
    }

    return res.status(200).json({
      status: 'success',
      dateRange: range.formatted,
      services: {
        totalServices,
        activeServices,
        inactiveServices: totalServices - activeServices,
        totalBookings,
        pendingBookings: statusMap.Pending,
        confirmedBookings: statusMap.Confirmed,
        completedBookings: statusMap.Completed,
        rejectedBookings: statusMap.Rejected,
        cancelledBookings: statusMap.Cancelled,
        statusBreakdown: [
          { label: 'Pending', count: statusMap.Pending },
          { label: 'Confirmed', count: statusMap.Confirmed },
          { label: 'Completed', count: statusMap.Completed },
          { label: 'Rejected', count: statusMap.Rejected },
          { label: 'Cancelled', count: statusMap.Cancelled },
        ],
        mostBookedServices: mostBookedServices.map((s) => ({
          serviceId: s._id,
          name: s.serviceName,
          bookingCount: s.bookingCount,
          completedCount: s.completedCount,
          estimatedValue: Math.round(s.estimatedValue * 100) / 100,
        })),
        monthlyTrends: monthlyBookings.map((m) => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          total: m.total,
          completed: m.completed,
        })),
        recentBookings: recentBookings.map((b) => ({
          id: b._id,
          bookingNumber: b.bookingNumber,
          serviceName: b.serviceName,
          customerName: b.customer?.name || 'Customer',
          bookingStatus: b.bookingStatus,
          scheduledDate: b.scheduledDate,
          scheduledTime: b.scheduledTime,
          price: b.price,
          createdAt: b.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

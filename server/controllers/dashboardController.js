import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import GardeningService from '../models/GardeningService.js';
import Booking from '../models/Booking.js';
import Wishlist from '../models/Wishlist.js';
import Address from '../models/Address.js';
import { createNotification } from '../services/notificationService.js';

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address || '',
  role: user.role,
  isApproved: user.isApproved,
  isVerified: user.isVerified,
  isActive: user.isActive,
  gardenerProfile: user.role === 'gardener' ? user.gardenerProfile : undefined,
  createdAt: user.createdAt,
});

// ========================
// Customer Dashboard APIs
// ========================

export const getCustomerDashboard = async (req, res, next) => {
  try {
    const [
      totalOrders,
      recentOrders,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      recentBookings,
      wishlistDoc,
      addressCount,
    ] = await Promise.all([
      Order.countDocuments({ customer: req.user._id }),
      Order.find({ customer: req.user._id }).sort({ createdAt: -1 }).limit(5),
      Booking.countDocuments({ customer: req.user._id }),
      Booking.countDocuments({
        customer: req.user._id,
        bookingStatus: 'Pending',
      }),
      Booking.countDocuments({
        customer: req.user._id,
        bookingStatus: 'Confirmed',
      }),
      Booking.find({ customer: req.user._id })
        .populate('gardener', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      Wishlist.findOne({ user: req.user._id }).populate({
        path: 'products',
        select: 'isActive vendor',
        populate: { path: 'vendor', select: 'role isApproved isActive' },
      }),
      Address.countDocuments({ user: req.user._id }),
    ]);

    const wishlistCount = (wishlistDoc?.products || []).filter(
      (p) =>
        p &&
        p.isActive &&
        p.vendor &&
        p.vendor.role === 'vendor' &&
        p.vendor.isApproved &&
        p.vendor.isActive
    ).length;

    return res.status(200).json({
      status: 'success',
      user: sanitizeUser(req.user),
      stats: {
        totalOrders,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        activeBookings: pendingBookings + confirmedBookings,
        wishlistCount,
        addressCount,
      },
      recentOrders,
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomerProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    // Explicitly allow only safe profile fields — never role, isApproved, isActive, or isVerified
    const { name, phone, address } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (address !== undefined) user.address = address.trim();

    await user.save();

    return res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Vendor Dashboard APIs
// ========================

export const getVendorDashboard = async (req, res, next) => {
  try {
    const vendorId = req.user._id.toString();
    const [products, vendorOrdersRaw] = await Promise.all([
      Product.find({ vendor: req.user._id }).sort({ createdAt: -1 }),
      Order.find({ 'items.vendor': req.user._id }).sort({ createdAt: -1 }),
    ]);

    const totalProducts = products.length;
    const activeProducts = products.filter((item) => item.isActive).length;

    let pendingOrders = 0;
    let completedOrders = 0;
    let totalEarnings = 0;

    const orders = vendorOrdersRaw.map((order) => {
      const vendorItems = order.items.filter(
        (item) => item.vendor.toString() === vendorId
      );
      const vendorSubtotal = vendorItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );
      const statuses = vendorItems.map((i) => i.itemStatus);
      let vendorStatus = 'Pending';
      if (statuses.every((s) => s === 'Cancelled')) {
        vendorStatus = 'Cancelled';
      } else {
        const active = statuses.filter((s) => s !== 'Cancelled');
        if (active.every((s) => s === 'Delivered')) {
          vendorStatus = 'Delivered';
          completedOrders += 1;
          totalEarnings += vendorSubtotal;
        } else {
          if (active.some((s) => s === 'Shipped' || s === 'Delivered')) {
            vendorStatus = 'Shipped';
          } else if (active.some((s) => s === 'Confirmed')) {
            vendorStatus = 'Confirmed';
          }
          pendingOrders += 1;
        }
      }

      return {
        _id: order._id,
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        vendorStatus,
        vendorSubtotal,
        items: vendorItems,
      };
    });

    return res.status(200).json({
      status: 'success',
      stats: {
        totalProducts,
        activeProducts,
        pendingOrders,
        completedOrders,
        totalEarnings,
      },
      products,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const createVendorProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const { name, category, price, stock, description, imageUrl, isActive } =
      req.body;

    const product = await Product.create({
      name: name.trim(),
      category,
      price: Number(price),
      stock: Number(stock ?? 0),
      description: description ? description.trim() : '',
      imageUrl: imageUrl ? imageUrl.trim() : '',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      vendor: req.user._id,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Product added successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateVendorProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      vendor: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    const { name, category, price, stock, description, imageUrl, isActive } =
      req.body;

    if (name !== undefined) product.name = name.trim();
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);
    if (description !== undefined) product.description = description.trim();
    if (imageUrl !== undefined) product.imageUrl = imageUrl.trim();
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    await product.save();

    return res.status(200).json({
      status: 'success',
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVendorProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      vendor: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Gardener Dashboard APIs
// ========================

export const getGardenerDashboard = async (req, res, next) => {
  try {
    const [services, bookings] = await Promise.all([
      GardeningService.find({ gardener: req.user._id }).sort({ createdAt: -1 }),
      Booking.find({ gardener: req.user._id })
        .populate('customer', 'name phone')
        .sort({ createdAt: -1 }),
    ]);

    const pendingRequests = bookings.filter(
      (b) => b.bookingStatus === 'Pending'
    ).length;
    const confirmedBookings = bookings.filter(
      (b) => b.bookingStatus === 'Confirmed'
    ).length;
    const completedServices = bookings.filter(
      (b) => b.bookingStatus === 'Completed'
    ).length;
    const totalEarnings = bookings
      .filter((b) => b.bookingStatus === 'Completed')
      .reduce((sum, b) => sum + (b.price || 0), 0);

    const upcomingAppointments = bookings.filter(
      (b) => b.bookingStatus === 'Confirmed'
    );
    const history = bookings.filter((b) =>
      ['Completed', 'Rejected', 'Cancelled'].includes(b.bookingStatus)
    );

    return res.status(200).json({
      status: 'success',
      stats: {
        totalRequests: bookings.length,
        upcomingBookings: confirmedBookings,
        pendingRequests,
        confirmedBookings,
        completedServices,
        totalEarnings,
        activeServices: services.filter((s) => s.isActive).length,
      },
      gardenerProfile: req.user.gardenerProfile || {
        isAvailable: true,
        hourlyRate: 499,
        specialties: ['Home Gardening', 'Plant Care'],
      },
      services,
      bookings,
      upcomingAppointments,
      history,
    });
  } catch (error) {
    next(error);
  }
};

export const updateGardenerSettings = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const { isAvailable, hourlyRate, specialties } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Gardener account not found.',
      });
    }

    user.gardenerProfile = {
      isAvailable:
        isAvailable !== undefined
          ? Boolean(isAvailable)
          : user.gardenerProfile?.isAvailable ?? true,
      hourlyRate:
        hourlyRate !== undefined
          ? Number(hourlyRate)
          : user.gardenerProfile?.hourlyRate ?? 499,
      specialties: Array.isArray(specialties)
        ? specialties.map((item) => String(item).trim()).filter(Boolean)
        : user.gardenerProfile?.specialties ?? ['Home Gardening'],
    };

    await user.save();

    return res.status(200).json({
      status: 'success',
      message: 'Gardener settings updated successfully.',
      gardenerProfile: user.gardenerProfile,
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Admin Dashboard APIs
// ========================

export const getAdminDashboard = async (_req, res, next) => {
  try {
    const [users, products, orders, bookings] = await Promise.all([
      User.find().sort({ createdAt: -1 }),
      Product.find().populate('vendor', 'name email').sort({ createdAt: -1 }),
      Order.find()
        .populate('customer', 'name email')
        .sort({ createdAt: -1 })
        .limit(50),
      Booking.find()
        .populate('customer', 'name email')
        .populate('gardener', 'name email')
        .sort({ createdAt: -1 })
        .limit(50),
    ]);

    const vendors = users.filter((u) => u.role === 'vendor');
    const gardeners = users.filter((u) => u.role === 'gardener');

    return res.status(200).json({
      status: 'success',
      stats: {
        totalUsers: users.length,
        totalVendors: vendors.length,
        totalGardeners: gardeners.length,
        totalProducts: products.length,
        totalOrders: orders.length,
        totalBookings: bookings.length,
        pendingBookings: bookings.filter((b) => b.bookingStatus === 'Pending')
          .length,
        confirmedBookings: bookings.filter(
          (b) => b.bookingStatus === 'Confirmed'
        ).length,
        cancelledBookings: bookings.filter(
          (b) => b.bookingStatus === 'Cancelled'
        ).length,
        pendingVendorApprovals: vendors.filter((v) => !v.isApproved).length,
        pendingGardenerApprovals: gardeners.filter((g) => !g.isApproved).length,
      },
      users: users.map(sanitizeUser),
      products,
      orders,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (
      status &&
      ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'].includes(
        String(status)
      )
    ) {
      filter.bookingStatus = String(status);
    }

    const bookings = await Booking.find(filter)
      .populate('customer', 'name email')
      .populate('gardener', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (
      status &&
      ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(
        String(status)
      )
    ) {
      filter.orderStatus = String(status);
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserApproval = async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    if (targetUser.role !== 'vendor' && targetUser.role !== 'gardener') {
      return res.status(400).json({
        status: 'error',
        message: 'Approval applies only to vendor and gardener accounts.',
      });
    }

    targetUser.isApproved = Boolean(isApproved);
    await targetUser.save();

    if (targetUser.isApproved) {
      const type =
        targetUser.role === 'vendor' ? 'vendor_approved' : 'gardener_approved';
      await createNotification({
        recipient: targetUser._id,
        type,
        title: 'Account Approved',
        message: `Your ${targetUser.role} account has been approved by an administrator. You can now access your dashboard.`,
        relatedEntityType: 'account',
        relatedEntityId: targetUser._id,
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `${targetUser.name} approval status updated.`,
      user: sanitizeUser(targetUser),
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    if (targetUser._id.equals(req.user._id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Administrators cannot deactivate their own account.',
      });
    }

    targetUser.isActive = Boolean(isActive);
    await targetUser.save();

    await createNotification({
      recipient: targetUser._id,
      type: 'account_status_changed',
      title: targetUser.isActive ? 'Account Activated' : 'Account Disabled',
      message: targetUser.isActive
        ? 'Your GreenNest account has been re-activated by an administrator.'
        : 'Your GreenNest account has been disabled by an administrator.',
      relatedEntityType: 'account',
      relatedEntityId: targetUser._id,
    });

    return res.status(200).json({
      status: 'success',
      message: `${targetUser.name} account status updated.`,
      user: sanitizeUser(targetUser),
    });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Product removed by administrator.',
    });
  } catch (error) {
    next(error);
  }
};

import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Product from '../models/Product.js';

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

export const getCustomerDashboard = async (req, res) => {
  return res.status(200).json({
    status: 'success',
    user: sanitizeUser(req.user),
    stats: {
      totalOrders: 0,
      activeBookings: 0,
      wishlistCount: 0,
    },
    recentOrders: [],
    recentBookings: [],
  });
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
    const products = await Product.find({ vendor: req.user._id }).sort({
      createdAt: -1,
    });

    const totalProducts = products.length;
    const activeProducts = products.filter((item) => item.isActive).length;

    return res.status(200).json({
      status: 'success',
      stats: {
        totalProducts,
        activeProducts,
        pendingOrders: 0,
        completedOrders: 0,
        totalEarnings: 0,
      },
      products,
      orders: [],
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

export const getGardenerDashboard = async (req, res) => {
  return res.status(200).json({
    status: 'success',
    stats: {
      upcomingBookings: 0,
      pendingRequests: 0,
      completedServices: 0,
      totalEarnings: 0,
    },
    gardenerProfile: req.user.gardenerProfile || {
      isAvailable: true,
      hourlyRate: 499,
      specialties: ['Home Gardening', 'Plant Care'],
    },
    bookings: [],
    history: [],
  });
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
    const [users, products] = await Promise.all([
      User.find().sort({ createdAt: -1 }),
      Product.find().populate('vendor', 'name email').sort({ createdAt: -1 }),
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
        totalOrders: 0,
        totalBookings: 0,
        pendingVendorApprovals: vendors.filter((v) => !v.isApproved).length,
        pendingGardenerApprovals: gardeners.filter((g) => !g.isApproved).length,
      },
      users: users.map(sanitizeUser),
      products,
      orders: [],
      bookings: [],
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

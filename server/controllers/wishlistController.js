import mongoose from 'mongoose';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';

const isProductPubliclyAvailable = (product) =>
  Boolean(
    product &&
      product.isActive &&
      product.vendor &&
      product.vendor.role === 'vendor' &&
      product.vendor.isApproved &&
      product.vendor.isActive
  );

const formatWishlistResponse = (wishlistDoc) => {
  if (!wishlistDoc) {
    return {
      products: [],
      totalItems: 0,
    };
  }

  const products = (wishlistDoc.products || [])
    .filter((p) => isProductPubliclyAvailable(p))
    .map((p) => ({
      id: p._id,
      name: p.name,
      category: p.category,
      price: p.price,
      stock: p.stock,
      imageUrl: p.imageUrl || '',
      vendorName: p.vendor?.name || 'GreenNest Partner Nursery',
    }));

  return {
    products,
    totalItems: products.length,
    updatedAt: wishlistDoc.updatedAt,
  };
};

const loadFormattedWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name category price stock imageUrl isActive vendor',
    populate: {
      path: 'vendor',
      select: 'name role isApproved isActive',
    },
  });

  return formatWishlistResponse(wishlist);
};

/**
 * GET /api/wishlist
 */
export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await loadFormattedWishlist(req.user._id);
    return res.status(200).json({
      status: 'success',
      wishlist,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/wishlist/:productId
 */
export const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid product ID format.',
      });
    }

    const product = await Product.findById(productId).populate(
      'vendor',
      'name role isApproved isActive'
    );

    if (!isProductPubliclyAvailable(product)) {
      return res.status(404).json({
        status: 'error',
        message: 'Product is not available.',
      });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, products: [] });
    }

    const alreadyExists = wishlist.products.some(
      (id) => id.toString() === product._id.toString()
    );

    if (alreadyExists) {
      return res.status(409).json({
        status: 'error',
        message: 'Product is already in your wishlist.',
      });
    }

    wishlist.products.push(product._id);
    await wishlist.save();

    const formatted = await loadFormattedWishlist(req.user._id);
    return res.status(200).json({
      status: 'success',
      message: 'Added to wishlist.',
      wishlist: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/wishlist/:productId
 */
export const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid product ID format.',
      });
    }

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(200).json({
        status: 'success',
        wishlist: formatWishlistResponse(null),
      });
    }

    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );
    await wishlist.save();

    const formatted = await loadFormattedWishlist(req.user._id);
    return res.status(200).json({
      status: 'success',
      message: 'Removed from wishlist.',
      wishlist: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/wishlist
 */
export const clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.products = [];
      await wishlist.save();
    }

    return res.status(200).json({
      status: 'success',
      message: 'Wishlist cleared.',
      wishlist: formatWishlistResponse(null),
    });
  } catch (error) {
    next(error);
  }
};

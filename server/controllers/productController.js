import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';

const PRODUCT_CATEGORIES = [
  'Indoor Plants',
  'Outdoor Plants',
  'Flowering Plants',
  'Seeds',
  'Pots & Planters',
  'Gardening Tools',
];

const CATEGORY_SLUG_MAP = {
  'indoor-plants': 'Indoor Plants',
  'outdoor-plants': 'Outdoor Plants',
  'flowering-plants': 'Flowering Plants',
  seeds: 'Seeds',
  'pots-planters': 'Pots & Planters',
  'gardening-tools': 'Gardening Tools',
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatPublicProduct = (product) => ({
  id: product._id,
  name: product.name,
  description: product.description || '',
  category: product.category,
  price: product.price,
  stock: product.stock,
  imageUrl: product.imageUrl || '',
  vendorName: product.vendor?.name || 'GreenNest Partner Nursery',
  createdAt: product.createdAt,
});

const getApprovedVendorIds = async () => {
  return User.find({
    role: 'vendor',
    isApproved: true,
    isActive: true,
  }).distinct('_id');
};

/**
 * GET /api/products/categories
 * Returns supported categories with active, approved-vendor product counts.
 */
export const getProductCategories = async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        status: 'error',
        message: 'Database connection is unavailable.',
      });
    }

    const approvedVendorIds = await getApprovedVendorIds();

    const counts = await Product.aggregate([
      {
        $match: {
          isActive: true,
          vendor: { $in: approvedVendorIds },
        },
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = Object.fromEntries(
      counts.map((entry) => [entry._id, entry.count])
    );

    const categories = PRODUCT_CATEGORIES.map((name) => ({
      name,
      slug: name.toLowerCase().replace(/\s+&\s+|\s+/g, '-'),
      count: countMap[name] || 0,
    }));

    return res.status(200).json({
      status: 'success',
      categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products
 * Public catalog listing with search, category, price range, sorting, and pagination.
 * Only returns active products belonging to active, approved vendors.
 */
export const getPublicProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        status: 'error',
        message: 'Database connection is unavailable.',
      });
    }

    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const approvedVendorIds = await getApprovedVendorIds();

    const filter = {
      isActive: true,
      vendor: { $in: approvedVendorIds },
    };

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (category && String(category).trim()) {
      const rawCat = String(category).trim();
      const mapped = CATEGORY_SLUG_MAP[rawCat.toLowerCase()] || rawCat;
      if (PRODUCT_CATEGORIES.includes(mapped)) {
        filter.category = mapped;
      } else {
        // Unknown category yields empty result cleanly
        return res.status(200).json({
          status: 'success',
          products: [],
          pagination: {
            total: 0,
            page: 1,
            limit: 12,
            totalPages: 0,
          },
        });
      }
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (Number.isNaN(min) || min < 0) {
        return res.status(400).json({
          status: 'error',
          message: 'minPrice must be a non-negative number.',
        });
      }
      filter.price = { ...filter.price, $gte: min };
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (Number.isNaN(max) || max < 0) {
        return res.status(400).json({
          status: 'error',
          message: 'maxPrice must be a non-negative number.',
        });
      }
      filter.price = { ...filter.price, $lte: max };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOption = { price: 1, createdAt: -1 };
    } else if (sort === 'price_desc') {
      sortOption = { price: -1, createdAt: -1 };
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .populate('vendor', 'name')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
    ]);

    return res.status(200).json({
      status: 'success',
      products: products.map(formatPublicProduct),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: total === 0 ? 0 : Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:id
 * Returns public details for a single active product owned by an approved vendor.
 */
export const getPublicProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid product ID format.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        status: 'error',
        message: 'Database connection is unavailable.',
      });
    }

    const product = await Product.findOne({ _id: id, isActive: true }).populate(
      'vendor',
      'name role isApproved isActive'
    );

    if (
      !product ||
      !product.vendor ||
      product.vendor.role !== 'vendor' ||
      !product.vendor.isApproved ||
      !product.vendor.isActive
    ) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      product: formatPublicProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

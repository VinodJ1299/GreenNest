import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import GardeningService from '../models/GardeningService.js';
import User from '../models/User.js';

const SERVICE_CATEGORIES = [
  'Home Gardening',
  'Lawn Maintenance',
  'Plant Care',
  'Pruning Services',
];

const CATEGORY_SLUG_MAP = {
  'home-gardening': 'Home Gardening',
  'lawn-maintenance': 'Lawn Maintenance',
  'plant-care': 'Plant Care',
  'pruning-services': 'Pruning Services',
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatPublicService = (service) => ({
  id: service._id,
  name: service.name,
  description: service.description,
  category: service.category,
  price: service.price,
  pricingType: service.pricingType,
  duration: service.duration,
  imageUrl: service.imageUrl || '',
  gardenerName: service.gardener?.name || 'GreenNest Verified Gardener',
  gardenerAvailable:
    service.gardener?.gardenerProfile?.isAvailable ?? true,
  gardenerSpecialties:
    service.gardener?.gardenerProfile?.specialties || [],
  createdAt: service.createdAt,
});

const getApprovedGardenerIds = async () => {
  return User.find({
    role: 'gardener',
    isApproved: true,
    isActive: true,
  }).distinct('_id');
};

/**
 * GET /api/services/categories
 */
export const getServiceCategories = async (_req, res, next) => {
  try {
    const approvedIds = await getApprovedGardenerIds();

    const counts = await GardeningService.aggregate([
      {
        $match: {
          isActive: true,
          gardener: { $in: approvedIds },
        },
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

    const categories = SERVICE_CATEGORIES.map((name) => ({
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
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
 * GET /api/services
 */
export const getPublicServices = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const approvedIds = await getApprovedGardenerIds();

    const filter = {
      isActive: true,
      gardener: { $in: approvedIds },
    };

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (category && String(category).trim()) {
      const rawCat = String(category).trim();
      const mapped = CATEGORY_SLUG_MAP[rawCat.toLowerCase()] || rawCat;
      if (SERVICE_CATEGORIES.includes(mapped)) {
        filter.category = mapped;
      } else {
        return res.status(200).json({
          status: 'success',
          services: [],
          pagination: { total: 0, page: 1, limit: 12, totalPages: 0 },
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
    if (sort === 'price_asc') sortOption = { price: 1, createdAt: -1 };
    if (sort === 'price_desc') sortOption = { price: -1, createdAt: -1 };

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [total, services] = await Promise.all([
      GardeningService.countDocuments(filter),
      GardeningService.find(filter)
        .populate('gardener', 'name gardenerProfile')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
    ]);

    return res.status(200).json({
      status: 'success',
      services: services.map(formatPublicService),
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
 * GET /api/services/:id
 */
export const getPublicServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid service ID format.',
      });
    }

    const service = await GardeningService.findOne({
      _id: id,
      isActive: true,
    }).populate('gardener', 'name role isApproved isActive gardenerProfile');

    if (
      !service ||
      !service.gardener ||
      service.gardener.role !== 'gardener' ||
      !service.gardener.isApproved ||
      !service.gardener.isActive
    ) {
      return res.status(404).json({
        status: 'error',
        message: 'Gardening service not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      service: formatPublicService(service),
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Gardener Protected APIs
// ========================

/**
 * GET /api/gardener/services
 */
export const getMyGardenerServices = async (req, res, next) => {
  try {
    const services = await GardeningService.find({
      gardener: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      services,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/gardener/services
 */
export const createGardenerService = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const {
      name,
      description,
      category,
      price,
      pricingType = 'fixed',
      duration,
      imageUrl = '',
      isActive = true,
    } = req.body;

    const service = await GardeningService.create({
      name: name.trim(),
      description: description.trim(),
      category,
      price: Number(price),
      pricingType,
      duration: duration.trim(),
      imageUrl: String(imageUrl).trim(),
      isActive: Boolean(isActive),
      gardener: req.user._id,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Gardening service created.',
      service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/gardener/services/:id
 */
export const updateGardenerService = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid service ID.',
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const service = await GardeningService.findOne({
      _id: id,
      gardener: req.user._id,
    });

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Gardening service not found.',
      });
    }

    const {
      name,
      description,
      category,
      price,
      pricingType,
      duration,
      imageUrl,
      isActive,
    } = req.body;

    if (name !== undefined) service.name = name.trim();
    if (description !== undefined) service.description = description.trim();
    if (category !== undefined) service.category = category;
    if (price !== undefined) service.price = Number(price);
    if (pricingType !== undefined) service.pricingType = pricingType;
    if (duration !== undefined) service.duration = duration.trim();
    if (imageUrl !== undefined) service.imageUrl = String(imageUrl).trim();
    if (isActive !== undefined) service.isActive = Boolean(isActive);

    await service.save();

    return res.status(200).json({
      status: 'success',
      message: 'Gardening service updated.',
      service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/gardener/services/:id
 * Deactivates the service (preserving booking history) and hides it from public listings.
 */
export const deactivateGardenerService = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid service ID.',
      });
    }

    const service = await GardeningService.findOne({
      _id: id,
      gardener: req.user._id,
    });

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Gardening service not found.',
      });
    }

    service.isActive = false;
    await service.save();

    return res.status(200).json({
      status: 'success',
      message: 'Service deactivated and removed from public listings.',
      service,
    });
  } catch (error) {
    next(error);
  }
};

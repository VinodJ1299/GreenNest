import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import Address from '../models/Address.js';

/**
 * GET /api/addresses
 */
export const getMyAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      status: 'success',
      addresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/addresses
 */
export const createAddress = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const {
      fullName,
      phone,
      addressLine,
      landmark = '',
      city,
      state,
      postalCode,
      addressType = 'Home',
      isDefault = false,
    } = req.body;

    const existingCount = await Address.countDocuments({ user: req.user._id });
    const shouldBeDefault = Boolean(isDefault) || existingCount === 0;

    if (shouldBeDefault) {
      await Address.updateMany(
        { user: req.user._id },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.create({
      user: req.user._id,
      fullName: fullName.trim(),
      phone: phone.trim(),
      addressLine: addressLine.trim(),
      landmark: String(landmark).trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      addressType,
      isDefault: shouldBeDefault,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Address saved successfully.',
      address,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/addresses/:id
 */
export const updateAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid address ID.',
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const address = await Address.findOne({ _id: id, user: req.user._id });
    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found.',
      });
    }

    const {
      fullName,
      phone,
      addressLine,
      landmark,
      city,
      state,
      postalCode,
      addressType,
      isDefault,
    } = req.body;

    if (fullName !== undefined) address.fullName = fullName.trim();
    if (phone !== undefined) address.phone = phone.trim();
    if (addressLine !== undefined) address.addressLine = addressLine.trim();
    if (landmark !== undefined) address.landmark = String(landmark).trim();
    if (city !== undefined) address.city = city.trim();
    if (state !== undefined) address.state = state.trim();
    if (postalCode !== undefined) address.postalCode = postalCode.trim();
    if (addressType !== undefined) address.addressType = addressType;

    if (isDefault === true) {
      await Address.updateMany(
        { user: req.user._id, _id: { $ne: address._id } },
        { $set: { isDefault: false } }
      );
      address.isDefault = true;
    }

    await address.save();

    return res.status(200).json({
      status: 'success',
      message: 'Address updated successfully.',
      address,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/addresses/:id/default
 */
export const setDefaultAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid address ID.',
      });
    }

    const address = await Address.findOne({ _id: id, user: req.user._id });
    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found.',
      });
    }

    await Address.updateMany(
      { user: req.user._id },
      { $set: { isDefault: false } }
    );
    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      status: 'success',
      message: 'Default delivery address updated.',
      address,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/addresses/:id
 */
export const deleteAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid address ID.',
      });
    }

    const address = await Address.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found.',
      });
    }

    // If the deleted address was default, promote the most recent remaining address
    if (address.isDefault) {
      const nextAddress = await Address.findOne({ user: req.user._id }).sort({
        createdAt: -1,
      });
      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Address deleted.',
    });
  } catch (error) {
    next(error);
  }
};

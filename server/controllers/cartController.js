import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const FREE_DELIVERY_THRESHOLD = 999;
const STANDARD_DELIVERY_CHARGE = 49;

const isProductPubliclyAvailable = (product) =>
  Boolean(
    product &&
      product.isActive &&
      product.vendor &&
      product.vendor.role === 'vendor' &&
      product.vendor.isApproved &&
      product.vendor.isActive
  );

const formatCartResponse = (cartDoc) => {
  if (!cartDoc) {
    return {
      items: [],
      totalItems: 0,
      subtotal: 0,
      deliveryCharge: 0,
      totalAmount: 0,
    };
  }

  const items = (cartDoc.items || [])
    .filter((entry) => entry.product)
    .map((entry) => {
      const p = entry.product;
      const available = isProductPubliclyAvailable(p);
      const unitPrice = available ? p.price : entry.priceSnapshot;
      const lineSubtotal = unitPrice * entry.quantity;

      return {
        productId: p._id,
        name: p.name,
        category: p.category,
        imageUrl: p.imageUrl || '',
        unitPrice,
        quantity: entry.quantity,
        subtotal: lineSubtotal,
        stock: p.stock,
        isAvailable: available && p.stock >= entry.quantity,
        vendorName: p.vendor?.name || 'GreenNest Partner Nursery',
      };
    });

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const deliveryCharge =
    subtotal === 0
      ? 0
      : subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_CHARGE;

  return {
    items,
    totalItems,
    subtotal,
    deliveryCharge,
    totalAmount: subtotal + deliveryCharge,
    updatedAt: cartDoc.updatedAt,
  };
};

const loadFormattedCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name category price stock imageUrl isActive vendor',
    populate: {
      path: 'vendor',
      select: 'name role isApproved isActive',
    },
  });

  return formatCartResponse(cart);
};

/**
 * GET /api/cart
 */
export const getCart = async (req, res, next) => {
  try {
    const cart = await loadFormattedCart(req.user._id);
    return res.status(200).json({
      status: 'success',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/cart/items
 */
export const addCartItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid productId is required.',
      });
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return res.status(400).json({
        status: 'error',
        message: 'Quantity must be a positive integer.',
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

    if (product.stock <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'This product is currently out of stock.',
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === product._id.toString()
    );

    const newQuantity =
      existingIndex >= 0
        ? cart.items[existingIndex].quantity + parsedQty
        : parsedQty;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        status: 'error',
        message: `Only ${product.stock} unit(s) available in stock.`,
      });
    }

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity = newQuantity;
      cart.items[existingIndex].priceSnapshot = product.price;
    } else {
      cart.items.push({
        product: product._id,
        quantity: newQuantity,
        priceSnapshot: product.price,
      });
    }

    await cart.save();
    const formatted = await loadFormattedCart(req.user._id);

    return res.status(200).json({
      status: 'success',
      message: 'Added to cart.',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/cart/items/:productId
 */
export const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid product ID.',
      });
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return res.status(400).json({
        status: 'error',
        message: 'Quantity must be at least 1.',
      });
    }

    const product = await Product.findById(productId).populate(
      'vendor',
      'name role isApproved isActive'
    );

    if (!isProductPubliclyAvailable(product)) {
      return res.status(404).json({
        status: 'error',
        message: 'Product is no longer available.',
      });
    }

    if (parsedQty > product.stock) {
      return res.status(400).json({
        status: 'error',
        message: `Only ${product.stock} unit(s) available in stock.`,
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        status: 'error',
        message: 'Cart not found.',
      });
    }

    const item = cart.items.find(
      (entry) => entry.product.toString() === productId
    );
    if (!item) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found in cart.',
      });
    }

    item.quantity = parsedQty;
    item.priceSnapshot = product.price;
    await cart.save();

    const formatted = await loadFormattedCart(req.user._id);
    return res.status(200).json({
      status: 'success',
      message: 'Cart updated.',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart/items/:productId
 */
export const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid product ID.',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(200).json({
        status: 'success',
        cart: formatCartResponse(null),
      });
    }

    cart.items = cart.items.filter(
      (entry) => entry.product.toString() !== productId
    );
    await cart.save();

    const formatted = await loadFormattedCart(req.user._id);
    return res.status(200).json({
      status: 'success',
      message: 'Item removed from cart.',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart
 */
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({
      status: 'success',
      message: 'Cart cleared.',
      cart: formatCartResponse(null),
    });
  } catch (error) {
    next(error);
  }
};

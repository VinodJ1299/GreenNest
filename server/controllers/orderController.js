import crypto from 'crypto';
import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import {
  createNotification,
  createNotifications,
} from '../services/notificationService.js';

const FREE_DELIVERY_THRESHOLD = 999;
const STANDARD_DELIVERY_CHARGE = 49;

const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GN-${datePart}-${randomPart}`;
};

const computeOverallOrderStatus = (items) => {
  const statuses = items.map((item) => item.itemStatus);
  if (statuses.every((s) => s === 'Cancelled')) return 'Cancelled';
  const active = statuses.filter((s) => s !== 'Cancelled');
  if (active.every((s) => s === 'Delivered')) return 'Delivered';
  if (active.some((s) => s === 'Shipped' || s === 'Delivered')) return 'Shipped';
  if (active.some((s) => s === 'Confirmed')) return 'Confirmed';
  return 'Pending';
};

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * POST /api/orders
 * Places a Cash on Delivery (COD) order from the customer's MongoDB cart inside an ACID transaction.
 */
export const placeOrder = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: errors.array()[0].msg,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  const idempotencyKey = (
    req.get('Idempotency-Key') ||
    req.body.idempotencyKey ||
    ''
  ).trim();

  if (idempotencyKey) {
    const existingOrder = await Order.findOne({
      customer: req.user._id,
      idempotencyKey,
    });
    if (existingOrder) {
      return res.status(200).json({
        status: 'success',
        message: 'Order already placed.',
        order: existingOrder,
        duplicate: true,
      });
    }
  }

  const { fullName, phone, address, city, state, postalCode, notes = '' } =
    req.body;

  const session = await mongoose.startSession();
  let createdOrder = null;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      if (!cart || !cart.items || cart.items.length === 0) {
        throw new HttpError(400, 'Your shopping cart is empty.');
      }

      const orderItems = [];
      let subtotal = 0;

      for (const cartItem of cart.items) {
        const product = await Product.findById(cartItem.product)
          .populate('vendor', 'name role isApproved isActive')
          .session(session);

        if (
          !product ||
          !product.isActive ||
          !product.vendor ||
          product.vendor.role !== 'vendor' ||
          !product.vendor.isApproved ||
          !product.vendor.isActive
        ) {
          throw new HttpError(
            400,
            `Product "${product?.name || 'Item'}" is no longer available.`
          );
        }

        // Atomically decrement stock inside the transaction
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: product._id,
            isActive: true,
            stock: { $gte: cartItem.quantity },
          },
          { $inc: { stock: -cartItem.quantity } },
          { new: true, session }
        );

        if (!updatedProduct) {
          throw new HttpError(
            400,
            `Insufficient stock for "${product.name}". Only ${product.stock} available.`
          );
        }

        const unitPrice = product.price;
        const itemSubtotal = unitPrice * cartItem.quantity;
        subtotal += itemSubtotal;

        orderItems.push({
          product: product._id,
          vendor: product.vendor._id,
          productName: product.name,
          imageUrl: product.imageUrl || '',
          unitPrice,
          quantity: cartItem.quantity,
          subtotal: itemSubtotal,
          itemStatus: 'Pending',
          stockRestored: false,
        });
      }

      const deliveryCharge =
        subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
      const totalAmount = subtotal + deliveryCharge;

      const orderPayload = {
        orderNumber: generateOrderNumber(),
        customer: req.user._id,
        items: orderItems,
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
        },
        subtotal,
        deliveryCharge,
        totalAmount,
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        notes: String(notes).trim(),
      };

      if (idempotencyKey) {
        orderPayload.idempotencyKey = idempotencyKey;
      }

      const [orderDoc] = await Order.create([orderPayload], { session });
      createdOrder = orderDoc;

      // Clear customer cart only after order creation succeeds
      cart.items = [];
      await cart.save({ session });
    });

    // Notify each vendor in the order (non-blocking, without exposing customer private details)
    const uniqueVendorIds = [
      ...new Set(createdOrder.items.map((item) => item.vendor.toString())),
    ];
    await createNotifications(
      uniqueVendorIds.map((vendorId) => ({
        recipient: vendorId,
        type: 'order_placed',
        title: 'New Order Received',
        message: `Order ${createdOrder.orderNumber} includes your nursery item(s).`,
        relatedEntityType: 'order',
        relatedEntityId: createdOrder._id,
        dedupeKey: `order_placed:${createdOrder._id}:${vendorId}`,
      }))
    );

    return res.status(201).json({
      status: 'success',
      message: 'Order placed successfully.',
      order: createdOrder,
    });
  } catch (error) {
    if (error.code === 11000 && idempotencyKey) {
      const existingOrder = await Order.findOne({
        customer: req.user._id,
        idempotencyKey,
      });
      if (existingOrder) {
        return res.status(200).json({
          status: 'success',
          message: 'Order already placed.',
          order: existingOrder,
          duplicate: true,
        });
      }
    }

    if (error instanceof HttpError) {
      return res.status(error.statusCode).json({
        status: 'error',
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * GET /api/orders/my-orders
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      status: 'success',
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/:id
 */
export const getMyOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid order ID format.',
      });
    }

    const order = await Order.findOne({ _id: id, customer: req.user._id });
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/orders/:id/cancel
 * Cancels an eligible customer order and restores stock at most once per item.
 */
export const cancelMyOrder = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid order ID format.',
    });
  }

  const session = await mongoose.startSession();
  let updatedOrder = null;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: id,
        customer: req.user._id,
      }).session(session);

      if (!order) {
        throw new HttpError(404, 'Order not found.');
      }

      if (order.orderStatus === 'Cancelled') {
        throw new HttpError(400, 'Order is already cancelled.');
      }

      const hasShippedOrDelivered = order.items.some(
        (item) =>
          item.itemStatus === 'Shipped' || item.itemStatus === 'Delivered'
      );

      if (hasShippedOrDelivered) {
        throw new HttpError(
          400,
          'Cannot cancel an order that has already been shipped or delivered.'
        );
      }

      for (const item of order.items) {
        if (item.itemStatus !== 'Cancelled' && !item.stockRestored) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
          item.stockRestored = true;
        }
        item.itemStatus = 'Cancelled';
      }

      order.orderStatus = 'Cancelled';
      order.paymentStatus = 'Cancelled';
      await order.save({ session });
      updatedOrder = order;
    });

    const uniqueVendorIds = [
      ...new Set(updatedOrder.items.map((item) => item.vendor.toString())),
    ];
    await createNotifications(
      uniqueVendorIds.map((vendorId) => ({
        recipient: vendorId,
        type: 'order_cancelled',
        title: 'Order Cancelled by Customer',
        message: `Order ${updatedOrder.orderNumber} was cancelled by the customer.`,
        relatedEntityType: 'order',
        relatedEntityId: updatedOrder._id,
        dedupeKey: `order_cancelled_cust:${updatedOrder._id}:${vendorId}`,
      }))
    );

    return res.status(200).json({
      status: 'success',
      message: 'Order cancelled and stock restored.',
      order: updatedOrder,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.statusCode).json({
        status: 'error',
        message: error.message,
      });
    }
    next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * GET /api/vendor/orders
 * Returns only orders containing the authenticated vendor's products, scoped to their items.
 */
export const getVendorOrders = async (req, res, next) => {
  try {
    const vendorId = req.user._id.toString();
    const orders = await Order.find({ 'items.vendor': req.user._id }).sort({
      createdAt: -1,
    });

    const vendorOrders = orders.map((order) => {
      const vendorItems = order.items.filter(
        (item) => item.vendor.toString() === vendorId
      );
      const vendorSubtotal = vendorItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );
      const vendorStatus = computeOverallOrderStatus(vendorItems);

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
      orders: vendorOrders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/vendor/orders/:orderId/status
 * Updates fulfillment status for ONLY the authenticated vendor's items in the order.
 */
export const updateVendorOrderStatus = async (req, res, next) => {
  const { orderId } = req.params;
  const { status: nextStatus } = req.body;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid order ID format.',
    });
  }

  if (
    !['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(
      nextStatus
    )
  ) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid order status value.',
    });
  }

  const vendorId = req.user._id.toString();
  const session = await mongoose.startSession();
  let responseOrder = null;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: orderId,
        'items.vendor': req.user._id,
      }).session(session);

      if (!order) {
        throw new HttpError(404, 'Order not found for your vendor account.');
      }

      const vendorItems = order.items.filter(
        (item) => item.vendor.toString() === vendorId
      );

      for (const item of vendorItems) {
        const allowed = ALLOWED_TRANSITIONS[item.itemStatus] || [];
        if (!allowed.includes(nextStatus)) {
          throw new HttpError(
            400,
            `Cannot transition item "${item.productName}" from ${item.itemStatus} to ${nextStatus}.`
          );
        }
      }

      for (const item of vendorItems) {
        if (nextStatus === 'Cancelled' && !item.stockRestored) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
          item.stockRestored = true;
        }
        item.itemStatus = nextStatus;
      }

      order.orderStatus = computeOverallOrderStatus(order.items);
      if (order.orderStatus === 'Delivered') {
        order.paymentStatus = 'Paid';
      } else if (order.orderStatus === 'Cancelled') {
        order.paymentStatus = 'Cancelled';
      }

      await order.save({ session });
      responseOrder = {
        _id: order._id,
        customer: order.customer,
        orderNumber: order.orderNumber,
        vendorStatus: computeOverallOrderStatus(vendorItems),
        items: vendorItems,
      };
    });

    const typeMap = {
      Confirmed: 'order_confirmed',
      Shipped: 'order_shipped',
      Delivered: 'order_delivered',
      Cancelled: 'order_cancelled',
    };
    const notifType = typeMap[nextStatus];
    if (notifType && responseOrder?.customer) {
      await createNotification({
        recipient: responseOrder.customer,
        type: notifType,
        title: `Order ${nextStatus}`,
        message: `Your items in order ${responseOrder.orderNumber} were marked as ${nextStatus}.`,
        relatedEntityType: 'order',
        relatedEntityId: responseOrder._id,
        dedupeKey: `${notifType}:${responseOrder._id}:${vendorId}`,
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `Order status updated to ${nextStatus}.`,
      order: responseOrder,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.statusCode).json({
        status: 'error',
        message: error.message,
      });
    }
    next(error);
  } finally {
    await session.endSession();
  }
};

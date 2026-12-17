const Order = require('../models/Order');
const Produce = require('../models/Produce');
const Deal = require('../models/Deal');
const asyncHandler = require('../utils/asyncHandler');
const { generateOrderNumber } = require('../utils/idGenerator');

/**
 * Create orders from cart items.
 * Uses atomic stock decrements (with rollback on partial failure) to prevent overselling.
 * Groups items by farmer so each farmer independently manages fulfillment and status.
 */
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, notes } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }
  if (
    !shippingAddress ||
    !shippingAddress.fullName ||
    !shippingAddress.phone ||
    !shippingAddress.addressLine ||
    !shippingAddress.city ||
    !shippingAddress.state ||
    !shippingAddress.postalCode
  ) {
    return res.status(400).json({ message: 'Complete shipping address details are required.' });
  }

  const groupedByFarmer = new Map();
  const committedDecrements = [];

  async function rollbackStock() {
    for (const dec of committedDecrements) {
      if (dec.type === 'deal') {
        await Deal.findByIdAndUpdate(dec.id, {
          $inc: { availableQuantity: dec.qty },
          $set: { isActive: true },
        });
      } else {
        await Produce.findByIdAndUpdate(dec.id, {
          $inc: { availableQuantity: dec.qty },
          $set: { isAvailable: true },
        });
      }
    }
  }

  try {
    for (const entry of items) {
      const qty = Number(entry.quantity);
      if (!qty || qty < 1 || !Number.isInteger(qty)) {
        await rollbackStock();
        return res.status(400).json({ message: 'Item quantity must be a positive whole number.' });
      }

      if (entry.dealId) {
        const now = new Date();
        const deal = await Deal.findOneAndUpdate(
          {
            _id: entry.dealId,
            isActive: true,
            endDate: { $gte: now },
            availableQuantity: { $gte: qty },
          },
          { $inc: { availableQuantity: -qty } },
          { new: true }
        );

        if (!deal) {
          await rollbackStock();
          const existing = await Deal.findById(entry.dealId);
          if (!existing || !existing.isActive || new Date(existing.endDate) < now) {
            return res.status(404).json({ message: 'Selected deal is expired or no longer active.' });
          }
          return res.status(400).json({
            message: `Insufficient deal stock for ${existing.productName}. Available: ${existing.availableQuantity} kg.`,
          });
        }

        if (deal.availableQuantity <= 0) {
          deal.isActive = false;
          await deal.save();
        }
        committedDecrements.push({ type: 'deal', id: deal._id, qty });

        const farmerId = deal.farmer.toString();
        if (!groupedByFarmer.has(farmerId)) groupedByFarmer.set(farmerId, []);
        groupedByFarmer.get(farmerId).push({
          produce: deal.produce || null,
          deal: deal._id,
          productName: deal.productName,
          pricePerKg: deal.offerPrice,
          unit: 'kg',
          quantity: qty,
          subtotal: Number((deal.offerPrice * qty).toFixed(2)),
          image: deal.image,
        });
      } else if (entry.produceId) {
        const produce = await Produce.findOneAndUpdate(
          {
            _id: entry.produceId,
            isAvailable: true,
            availableQuantity: { $gte: qty },
          },
          { $inc: { availableQuantity: -qty } },
          { new: true }
        );

        if (!produce) {
          await rollbackStock();
          const existing = await Produce.findById(entry.produceId);
          if (!existing || !existing.isAvailable) {
            return res.status(404).json({ message: 'Selected product is unavailable.' });
          }
          return res.status(400).json({
            message: `Insufficient stock for ${existing.name}. Available: ${existing.availableQuantity} ${existing.unit}.`,
          });
        }

        if (produce.availableQuantity <= 0) {
          produce.isAvailable = false;
          await produce.save();
        }
        committedDecrements.push({ type: 'produce', id: produce._id, qty });

        const farmerId = produce.farmer.toString();
        if (!groupedByFarmer.has(farmerId)) groupedByFarmer.set(farmerId, []);
        groupedByFarmer.get(farmerId).push({
          produce: produce._id,
          deal: null,
          productName: produce.name,
          pricePerKg: produce.pricePerKg,
          unit: produce.unit || 'kg',
          quantity: qty,
          subtotal: Number((produce.pricePerKg * qty).toFixed(2)),
          image: produce.image,
        });
      } else {
        await rollbackStock();
        return res.status(400).json({ message: 'Each cart item must reference a product or deal.' });
      }
    }

    const resolvedMethod = paymentMethod || 'Cash on Delivery';
    const paymentStatus =
      resolvedMethod === 'Cash on Delivery' ? 'Pending (COD)' : 'Demo Paid (Simulated)';

    const createdOrders = [];
    for (const [farmerId, farmerItems] of groupedByFarmer.entries()) {
      const totalAmount = Number(
        farmerItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
      );

      const order = await Order.create({
        orderNumber: generateOrderNumber(),
        buyer: req.user._id,
        buyerRole: req.user.role,
        farmer: farmerId,
        items: farmerItems,
        totalAmount,
        shippingAddress,
        paymentMethod: resolvedMethod,
        paymentStatus,
        notes: notes || '',
        status: 'Pending',
        statusHistory: [{ status: 'Pending', note: 'Order placed by buyer.' }],
      });

      await order.populate('farmer', 'name location phone businessName');
      createdOrders.push(order);
    }

    res.status(201).json({
      message: 'Order placed successfully.',
      orders: createdOrders,
    });
  } catch (err) {
    await rollbackStock();
    throw err;
  }
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ buyer: req.user._id })
    .populate('farmer', 'name location phone businessName')
    .sort({ createdAt: -1 });
  res.json({ orders, count: orders.length });
});

const getIncomingOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ farmer: req.user._id })
    .populate('buyer', 'name email phone role businessName location')
    .sort({ createdAt: -1 });
  res.json({ orders, count: orders.length });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('buyer', 'name email phone role businessName')
    .populate('farmer', 'name email phone location businessName');

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const isBuyer = order.buyer._id.toString() === req.user._id.toString();
  const isFarmer = order.farmer._id.toString() === req.user._id.toString();
  if (!isBuyer && !isFarmer && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this order.' });
  }

  res.json({ order });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const isFarmer = order.farmer.toString() === req.user._id.toString();
  const isBuyer = order.buyer.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (isBuyer && !isFarmer && !isAdmin) {
    if (status !== 'Cancelled' || order.status !== 'Pending') {
      return res.status(403).json({
        message: 'Buyers can only cancel orders while they are still Pending.',
      });
    }
  } else if (!isFarmer && !isAdmin) {
    return res.status(403).json({ message: 'Not authorized to update order status.' });
  }

  if (['Cancelled', 'Rejected', 'Delivered'].includes(order.status)) {
    return res.status(400).json({ message: `Order is already ${order.status} and cannot be changed.` });
  }

  if (['Cancelled', 'Rejected'].includes(status) && !['Cancelled', 'Rejected'].includes(order.status)) {
    for (const item of order.items) {
      if (item.deal) {
        await Deal.findByIdAndUpdate(item.deal, {
          $inc: { availableQuantity: item.quantity },
          $set: { isActive: true },
        });
      } else if (item.produce) {
        await Produce.findByIdAndUpdate(item.produce, {
          $inc: { availableQuantity: item.quantity },
          $set: { isAvailable: true },
        });
      }
    }
  }

  order.status = status;
  order.statusHistory.push({
    status,
    note: note || `Status updated to ${status}`,
    updatedAt: new Date(),
  });

  await order.save();
  await order.populate('buyer', 'name email phone role businessName');
  await order.populate('farmer', 'name location phone businessName');

  res.json({ message: `Order status updated to ${status}.`, order });
});

module.exports = {
  createOrder,
  getMyOrders,
  getIncomingOrders,
  getOrderById,
  updateOrderStatus,
};

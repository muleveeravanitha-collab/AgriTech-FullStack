const User = require('../models/User');
const Produce = require('../models/Produce');
const Order = require('../models/Order');
const Land = require('../models/Land');
const Deal = require('../models/Deal');
const asyncHandler = require('../utils/asyncHandler');

const getPublicStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [
    registeredFarmers,
    availableProducts,
    completedOrders,
    availableLands,
    activeDeals,
    totalUsers,
  ] = await Promise.all([
    User.countDocuments({ role: 'farmer', isActive: true }),
    Produce.countDocuments({ isAvailable: true, availableQuantity: { $gt: 0 } }),
    Order.countDocuments({ status: 'Delivered' }),
    Land.countDocuments({ isAvailable: true }),
    Deal.countDocuments({
      isActive: true,
      availableQuantity: { $gt: 0 },
      startDate: { $lte: now },
      endDate: { $gte: now },
    }),
    User.countDocuments({ isActive: true }),
  ]);

  res.json({
    registeredFarmers,
    availableProducts,
    completedOrders,
    availableLands,
    activeDeals,
    totalUsers,
  });
});

const getFarmerAnalytics = asyncHandler(async (req, res) => {
  const farmerId = req.user._id;
  const [products, deals, orders] = await Promise.all([
    Produce.find({ farmer: farmerId }),
    Deal.find({ farmer: farmerId }),
    Order.find({ farmer: farmerId }),
  ]);

  const totalRevenue = orders
    .filter((o) => !['Cancelled', 'Rejected'].includes(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const deliveredRevenue = orders
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const statusBreakdown = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const lowStockProducts = products.filter((p) => p.availableQuantity <= 15);

  const now = new Date();
  res.json({
    totalProducts: products.length,
    activeDeals: deals.filter((d) => d.isActive && new Date(d.endDate) >= now).length,
    totalOrders: orders.length,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    deliveredRevenue: Number(deliveredRevenue.toFixed(2)),
    statusBreakdown,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
  });
});

module.exports = { getPublicStats, getFarmerAnalytics };

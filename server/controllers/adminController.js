const User = require('../models/User');
const Produce = require('../models/Produce');
const Order = require('../models/Order');
const Land = require('../models/Land');
const Lease = require('../models/Lease');
const Deal = require('../models/Deal');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');

const getAdminOverview = asyncHandler(async (_req, res) => {
  const now = new Date();

  const [
    roleAgg,
    activeUsersCount,
    productsCount,
    orderAgg,
    landsCount,
    activeDealsCount,
    totalDealsCount,
    leaseAgg,
    complaintAgg,
    recentOrders,
    recentUsers,
    recentComplaints,
    recentLeases,
  ] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    User.countDocuments({ isActive: true }),
    Produce.countDocuments(),
    Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]),
    Land.countDocuments(),
    Deal.countDocuments({
      isActive: true,
      availableQuantity: { $gt: 0 },
      startDate: { $lte: now },
      endDate: { $gte: now },
    }),
    Deal.countDocuments(),
    Lease.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.find().select('orderNumber status totalAmount createdAt').populate('buyer', 'name').sort({ createdAt: -1 }).limit(4),
    User.find().select('name role createdAt').sort({ createdAt: -1 }).limit(4),
    Complaint.find().select('complaintId subject status createdAt').sort({ createdAt: -1 }).limit(4),
    Lease.find().select('intendedCrop status createdAt').populate('farmer', 'name').sort({ createdAt: -1 }).limit(3),
  ]);

  const roleCounts = roleAgg.reduce((acc, r) => {
    acc[r._id] = r.count;
    return acc;
  }, {});
  const totalUsers = roleAgg.reduce((sum, r) => sum + r.count, 0);

  const orderStatusCounts = orderAgg.reduce((acc, o) => {
    acc[o._id] = o.count;
    return acc;
  }, {});
  const ordersCount = orderAgg.reduce((sum, o) => sum + o.count, 0);
  const totalRevenue = orderAgg
    .filter((o) => !['Cancelled', 'Rejected'].includes(o._id))
    .reduce((sum, o) => sum + o.revenue, 0);

  const leaseStatusCounts = leaseAgg.reduce((acc, l) => {
    acc[l._id] = l.count;
    return acc;
  }, {});
  const leasesCount = leaseAgg.reduce((sum, l) => sum + l.count, 0);

  const complaintStatusCounts = complaintAgg.reduce((acc, c) => {
    acc[c._id] = c.count;
    return acc;
  }, {});
  const complaintsCount = complaintAgg.reduce((sum, c) => sum + c.count, 0);

  const totalFarmers = roleCounts.farmer || 0;
  const totalCustomers = roleCounts.customer || 0;
  const totalBusinesses =
    (roleCounts.agricultural_shop || 0) +
    (roleCounts.juice_business || 0) +
    (roleCounts.goshala || 0);
  const totalLandowners = roleCounts.landowner || 0;
  const pendingOrdersCount = orderStatusCounts.Pending || 0;
  const pendingLeasesCount = leaseStatusCounts.Pending || 0;

  const recentActivities = [
    ...recentOrders.map((o) => ({
      id: `act-ord-${o._id}`,
      type: 'Order',
      title: `Order ${o.orderNumber} (${o.status})`,
      detail: `${o.buyer?.name || 'Buyer'} • ₹${o.totalAmount.toLocaleString()}`,
      createdAt: o.createdAt,
    })),
    ...recentUsers.map((u) => ({
      id: `act-usr-${u._id}`,
      type: 'User',
      title: `Registered: ${u.name}`,
      detail: `Role: ${u.role}`,
      createdAt: u.createdAt,
    })),
    ...recentComplaints.map((c) => ({
      id: `act-cmp-${c._id}`,
      type: 'Complaint',
      title: `${c.complaintId}: ${c.subject}`,
      detail: `Status: ${c.status}`,
      createdAt: c.createdAt,
    })),
    ...recentLeases.map((l) => ({
      id: `act-lse-${l._id}`,
      type: 'Lease',
      title: `Lease Request (${l.status})`,
      detail: `${l.farmer?.name || 'Farmer'} • ${l.intendedCrop}`,
      createdAt: l.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  res.json({
    totalUsers,
    activeUsers: activeUsersCount,
    totalFarmers,
    totalCustomers,
    totalBusinesses,
    totalLandowners,
    roleCounts,
    productsCount,
    dealsCount: activeDealsCount,
    totalDealsCount,
    ordersCount,
    pendingOrdersCount,
    orderStatusCounts,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    landsCount,
    leasesCount,
    pendingLeasesCount,
    leaseStatusCounts,
    complaintsCount,
    complaintStatusCounts,
    recentActivities,
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const filter = {};
  if (role && role !== 'all') filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { email: { $regex: search.trim(), $options: 'i' } },
      { businessName: { $regex: search.trim(), $options: 'i' } },
    ];
  }
  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  res.json({ users, count: users.length });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, user });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot delete your own admin account.' });
  }
  await user.deleteOne();
  res.json({ message: 'User deleted successfully.' });
});

const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .populate('buyer', 'name email role businessName')
    .populate('farmer', 'name email businessName location')
    .sort({ createdAt: -1 });
  res.json({ orders, count: orders.length });
});

const getAllComplaints = asyncHandler(async (_req, res) => {
  const complaints = await Complaint.find()
    .populate('user', 'name email role businessName')
    .sort({ createdAt: -1 });
  res.json({ complaints, count: complaints.length });
});

const getAllLeases = asyncHandler(async (_req, res) => {
  const leases = await Lease.find()
    .populate('land', 'title location acreage rentalPrice')
    .populate('farmer', 'name email phone')
    .populate('landowner', 'name email phone')
    .sort({ createdAt: -1 });
  res.json({ leases, count: leases.length });
});

const getAllDeals = asyncHandler(async (_req, res) => {
  const deals = await Deal.find()
    .populate('farmer', 'name email businessName location')
    .populate('produce', 'name category')
    .sort({ createdAt: -1 });
  res.json({ deals, count: deals.length });
});

module.exports = {
  getAdminOverview,
  getUsers,
  toggleUserStatus,
  deleteUser,
  getAllOrders,
  getAllComplaints,
  getAllLeases,
  getAllDeals,
};

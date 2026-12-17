const User = require('../models/User');
const Order = require('../models/Order');
const Produce = require('../models/Produce');
const Lease = require('../models/Lease');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    location: user.location,
    address: user.address || '',
    village: user.village || '',
    district: user.district || '',
    state: user.state || '',
    businessName: user.businessName,
    farmDetails: user.farmDetails || { farmSizeAcres: 0, primaryCrops: '', farmingMethod: '' },
    bio: user.bio,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

const getProfile = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const {
    name,
    phone,
    location,
    address,
    village,
    district,
    state,
    businessName,
    farmDetails,
    bio,
    currentPassword,
    newPassword,
  } = req.body;

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (location !== undefined) user.location = location;
  if (address !== undefined) user.address = address;
  if (village !== undefined) user.village = village;
  if (district !== undefined) user.district = district;
  if (state !== undefined) user.state = state;
  if (businessName !== undefined) user.businessName = businessName;
  if (bio !== undefined) user.bio = bio;

  if (farmDetails && typeof farmDetails === 'object') {
    user.farmDetails = {
      farmSizeAcres:
        farmDetails.farmSizeAcres !== undefined
          ? Number(farmDetails.farmSizeAcres) || 0
          : user.farmDetails?.farmSizeAcres || 0,
      primaryCrops:
        farmDetails.primaryCrops !== undefined
          ? String(farmDetails.primaryCrops)
          : user.farmDetails?.primaryCrops || '',
      farmingMethod:
        farmDetails.farmingMethod !== undefined
          ? String(farmDetails.farmingMethod)
          : user.farmDetails?.farmingMethod || '',
    };
  }

  // Keep summary location helpful if district/state provided without location
  if (!user.location && (user.district || user.state)) {
    user.location = [user.district, user.state].filter(Boolean).join(', ');
  }

  if (newPassword) {
    if (!currentPassword || !(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }
    user.password = newPassword;
  }

  await user.save();
  res.json({
    message: 'Profile updated successfully.',
    user: sanitizeUser(user),
  });
});

/**
 * Role-aware notifications feed built from live MongoDB records
 * (pending orders, low stock, lease updates, complaint admin responses).
 */
const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = [];
  const uid = req.user._id;
  const role = req.user.role;

  if (role === 'farmer') {
    const [pendingOrders, lowStock, leases] = await Promise.all([
      Order.find({ farmer: uid, status: 'Pending' }).sort({ createdAt: -1 }).limit(5),
      Produce.find({ farmer: uid, availableQuantity: { $lte: 15 } }).limit(5),
      Lease.find({ farmer: uid }).populate('land', 'title').sort({ updatedAt: -1 }).limit(5),
    ]);

    for (const o of pendingOrders) {
      notifications.push({
        id: `ord-${o._id}`,
        type: 'order',
        title: `New Pending Order ${o.orderNumber}`,
        message: `Order worth ₹${o.totalAmount.toLocaleString()} awaits your confirmation.`,
        createdAt: o.createdAt,
      });
    }
    for (const p of lowStock) {
      notifications.push({
        id: `stk-${p._id}`,
        type: 'stock',
        title: `Low Stock Alert: ${p.name}`,
        message: `Only ${p.availableQuantity} ${p.unit} remaining in inventory.`,
        createdAt: p.updatedAt,
      });
    }
    for (const l of leases) {
      notifications.push({
        id: `lse-${l._id}`,
        type: 'lease',
        title: `Lease Request ${l.status}: ${l.land?.title || 'Agricultural Plot'}`,
        message: l.landownerNote || `Current status is ${l.status}.`,
        createdAt: l.updatedAt,
      });
    }
  } else if (role === 'landowner') {
    const incomingLeases = await Lease.find({ landowner: uid, status: 'Pending' })
      .populate('land', 'title')
      .populate('farmer', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    for (const l of incomingLeases) {
      notifications.push({
        id: `lse-in-${l._id}`,
        type: 'lease',
        title: `New Lease Request for ${l.land?.title || 'Land'}`,
        message: `${l.farmer?.name || 'A farmer'} requested a ${l.durationMonths}-month lease.`,
        createdAt: l.createdAt,
      });
    }
  } else if (['customer', 'agricultural_shop', 'juice_business', 'goshala'].includes(role)) {
    const recentOrders = await Order.find({ buyer: uid }).sort({ updatedAt: -1 }).limit(5);
    for (const o of recentOrders) {
      notifications.push({
        id: `buy-ord-${o._id}`,
        type: 'order',
        title: `Order ${o.orderNumber} is ${o.status}`,
        message: `Total ₹${o.totalAmount.toLocaleString()} • Payment: ${o.paymentStatus || 'Pending (COD)'}`,
        createdAt: o.updatedAt,
      });
    }
  }

  const myComplaints = await Complaint.find({ user: uid, adminResponse: { $ne: '' } })
    .sort({ updatedAt: -1 })
    .limit(5);
  for (const c of myComplaints) {
    notifications.push({
      id: `cmp-${c._id}`,
      type: 'complaint',
      title: `Support Update (${c.complaintId}): ${c.status}`,
      message: c.adminResponse,
      createdAt: c.updatedAt,
    });
  }

  notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ notifications, count: notifications.length });
});

module.exports = { sanitizeUser, getProfile, updateProfile, getMyNotifications };

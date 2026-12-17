const Lease = require('../models/Lease');
const Land = require('../models/Land');
const asyncHandler = require('../utils/asyncHandler');

const createLeaseRequest = asyncHandler(async (req, res) => {
  const { landId, durationMonths, proposedStartDate, intendedCrop, message } = req.body;

  const land = await Land.findById(landId);
  if (!land) {
    return res.status(404).json({ message: 'Land listing not found.' });
  }
  if (!land.isAvailable) {
    return res.status(400).json({ message: 'This land is currently unavailable for leasing.' });
  }

  const existingPending = await Lease.findOne({
    land: land._id,
    farmer: req.user._id,
    status: { $in: ['Pending', 'Approved', 'Active'] },
  });
  if (existingPending) {
    return res
      .status(409)
      .json({ message: 'You already have an active or pending lease request for this land.' });
  }

  const lease = await Lease.create({
    land: land._id,
    farmer: req.user._id,
    landowner: land.landowner,
    durationMonths: Number(durationMonths),
    proposedStartDate: new Date(proposedStartDate),
    intendedCrop,
    message: message || '',
    status: 'Pending',
  });

  await lease.populate('land', 'title location acreage rentalPrice pricePeriod images');
  await lease.populate('landowner', 'name phone email');

  res.status(201).json({ message: 'Lease request submitted successfully.', lease });
});

const getMyLeaseRequests = asyncHandler(async (req, res) => {
  const leases = await Lease.find({ farmer: req.user._id })
    .populate('land', 'title location acreage rentalPrice pricePeriod images isAvailable')
    .populate('landowner', 'name phone email')
    .sort({ createdAt: -1 });
  res.json({ leases, count: leases.length });
});

const getIncomingLeaseRequests = asyncHandler(async (req, res) => {
  const leases = await Lease.find({ landowner: req.user._id })
    .populate('land', 'title location acreage rentalPrice pricePeriod')
    .populate('farmer', 'name email phone location')
    .sort({ createdAt: -1 });
  res.json({ leases, count: leases.length });
});

const updateLeaseStatus = asyncHandler(async (req, res) => {
  const { status, landownerNote } = req.body;
  const lease = await Lease.findById(req.params.id);
  if (!lease) {
    return res.status(404).json({ message: 'Lease request not found.' });
  }

  const isLandowner = lease.landowner.toString() === req.user._id.toString();
  const isFarmer = lease.farmer.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (isFarmer && !isLandowner && !isAdmin) {
    if (status !== 'Cancelled' || lease.status !== 'Pending') {
      return res
        .status(403)
        .json({ message: 'Farmers can only cancel pending lease requests.' });
    }
  } else if (!isLandowner && !isAdmin) {
    return res.status(403).json({ message: 'Not authorized to update lease status.' });
  }

  lease.status = status;
  if (landownerNote !== undefined) {
    lease.landownerNote = landownerNote;
  }
  await lease.save();

  if (status === 'Active' || status === 'Approved') {
    await Land.findByIdAndUpdate(lease.land, { isAvailable: false });
  } else if (status === 'Completed' || status === 'Rejected' || status === 'Cancelled') {
    await Land.findByIdAndUpdate(lease.land, { isAvailable: true });
  }

  await lease.populate('land', 'title location acreage rentalPrice pricePeriod isAvailable');
  await lease.populate('farmer', 'name email phone location');

  res.json({ message: `Lease request marked as ${status}.`, lease });
});

module.exports = {
  createLeaseRequest,
  getMyLeaseRequests,
  getIncomingLeaseRequests,
  updateLeaseStatus,
};

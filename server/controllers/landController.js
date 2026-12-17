const Land = require('../models/Land');
const asyncHandler = require('../utils/asyncHandler');
const { resolveUploadedFileUrl } = require('../config/upload');

const DEFAULT_LAND_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80';

const getLands = asyncHandler(async (req, res) => {
  const { location, minAcreage, maxAcreage, maxPrice, soilType, landType, availableOnly, page, limit } =
    req.query;
  const filter = {};

  if (location) {
    const locRegex = { $regex: location.trim(), $options: 'i' };
    filter.$or = [{ location: locRegex }, { district: locRegex }, { state: locRegex }];
  }
  if (soilType && soilType !== 'All') {
    filter.soilType = { $regex: soilType.trim(), $options: 'i' };
  }
  if (landType && landType !== 'All') {
    filter.landType = { $regex: landType.trim(), $options: 'i' };
  }
  if (availableOnly === 'true') {
    filter.isAvailable = true;
  }
  if (minAcreage || maxAcreage) {
    filter.acreage = {};
    if (minAcreage) filter.acreage.$gte = Number(minAcreage);
    if (maxAcreage) filter.acreage.$lte = Number(maxAcreage);
  }
  if (maxPrice) {
    filter.rentalPrice = { $lte: Number(maxPrice) };
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = limit ? Math.min(100, Math.max(1, Number(limit))) : 0;
  const total = await Land.countDocuments(filter);

  let query = Land.find(filter)
    .populate('landowner', 'name location district state phone email')
    .sort({ createdAt: -1 });
  if (limitNum > 0) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const lands = await query;

  res.json({
    lands,
    count: lands.length,
    pagination: {
      page: pageNum,
      limit: limitNum || total,
      total,
      pages: limitNum > 0 ? Math.max(1, Math.ceil(total / limitNum)) : 1,
    },
  });
});

const getLandById = asyncHandler(async (req, res) => {
  const land = await Land.findById(req.params.id).populate(
    'landowner',
    'name location phone email'
  );
  if (!land) {
    return res.status(404).json({ message: 'Land listing not found.' });
  }
  res.json({ land });
});

const getMyLands = asyncHandler(async (req, res) => {
  const lands = await Land.find({ landowner: req.user._id }).sort({ createdAt: -1 });
  res.json({ lands, count: lands.length });
});

const createLand = asyncHandler(async (req, res) => {
  const {
    title,
    location,
    district,
    state,
    acreage,
    soilType,
    waterAvailability,
    electricityAvailability,
    landType,
    leaseDuration,
    rentalPrice,
    pricePeriod,
    description,
    images,
  } = req.body;

  const uploadedUrls = [];
  if (Array.isArray(req.files) && req.files.length > 0) {
    for (const file of req.files) {
      const url = await resolveUploadedFileUrl(file);
      if (url) uploadedUrls.push(url);
    }
  } else if (req.file) {
    const url = await resolveUploadedFileUrl(req.file);
    if (url) uploadedUrls.push(url);
  }

  let parsedBodyImages = [];
  if (Array.isArray(images)) {
    parsedBodyImages = images.filter(Boolean);
  } else if (typeof images === 'string' && images.trim()) {
    parsedBodyImages = images
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const resolvedImages = [...uploadedUrls, ...parsedBodyImages];
  if (resolvedImages.length === 0) {
    resolvedImages.push(DEFAULT_LAND_IMAGE);
  }

  const resolvedLocation =
    location || [district, state].filter(Boolean).join(', ') || 'India';

  const land = await Land.create({
    landowner: req.user._id,
    title,
    location: resolvedLocation,
    district: district || '',
    state: state || '',
    acreage: Number(acreage),
    soilType,
    waterAvailability,
    electricityAvailability: electricityAvailability || 'Available (3-Phase)',
    landType: landType || 'Irrigated Farmland',
    leaseDuration: leaseDuration || '6 - 36 Months',
    rentalPrice: Number(rentalPrice),
    pricePeriod: pricePeriod || 'month',
    description,
    images: resolvedImages,
    isAvailable: true,
  });

  await land.populate('landowner', 'name location phone email');
  res.status(201).json({ message: 'Land listing created successfully.', land });
});

const updateLand = asyncHandler(async (req, res) => {
  const land = await Land.findById(req.params.id);
  if (!land) {
    return res.status(404).json({ message: 'Land listing not found.' });
  }

  if (land.landowner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to update this land listing.' });
  }

  const fields = [
    'title',
    'location',
    'district',
    'state',
    'acreage',
    'soilType',
    'waterAvailability',
    'electricityAvailability',
    'landType',
    'leaseDuration',
    'rentalPrice',
    'pricePeriod',
    'description',
    'isAvailable',
  ];

  for (const f of fields) {
    if (req.body[f] !== undefined) {
      if (f === 'acreage' || f === 'rentalPrice') {
        land[f] = Number(req.body[f]);
      } else if (f === 'isAvailable') {
        land[f] = req.body[f] === true || req.body[f] === 'true';
      } else {
        land[f] = req.body[f];
      }
    }
  }

  if (Array.isArray(req.files) && req.files.length > 0) {
    const newUrls = [];
    for (const file of req.files) {
      const url = await resolveUploadedFileUrl(file);
      if (url) newUrls.push(url);
    }
    if (newUrls.length > 0) land.images = newUrls;
  }

  await land.save();
  await land.populate('landowner', 'name location phone email');
  res.json({ message: 'Land listing updated successfully.', land });
});

const deleteLand = asyncHandler(async (req, res) => {
  const land = await Land.findById(req.params.id);
  if (!land) {
    return res.status(404).json({ message: 'Land listing not found.' });
  }

  if (land.landowner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to delete this land listing.' });
  }

  await land.deleteOne();
  res.json({ message: 'Land listing deleted successfully.' });
});

module.exports = { getLands, getLandById, getMyLands, createLand, updateLand, deleteLand };

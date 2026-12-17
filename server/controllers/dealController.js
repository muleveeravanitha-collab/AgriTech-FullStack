const Deal = require('../models/Deal');
const Produce = require('../models/Produce');
const asyncHandler = require('../utils/asyncHandler');
const { resolveUploadedFileUrl } = require('../config/upload');

const getDeals = asyncHandler(async (req, res) => {
  const { dealType, activeOnly } = req.query;
  const filter = {};

  if (dealType && ['daily', 'weekly'].includes(dealType)) {
    filter.dealType = dealType;
  }

  if (activeOnly === 'true') {
    const now = new Date();
    filter.isActive = true;
    filter.availableQuantity = { $gt: 0 };
    filter.startDate = { $lte: now };
    filter.endDate = { $gte: now };
  }

  const deals = await Deal.find(filter)
    .populate('farmer', 'name location businessName')
    .populate('produce', 'name category location unit')
    .sort({ createdAt: -1 });

  res.json({ deals, count: deals.length });
});

const getMyDeals = asyncHandler(async (req, res) => {
  const deals = await Deal.find({ farmer: req.user._id })
    .populate('produce', 'name category unit')
    .sort({ createdAt: -1 });
  res.json({ deals, count: deals.length });
});

const createDeal = asyncHandler(async (req, res) => {
  const {
    produceId,
    productName,
    category,
    dealType,
    originalPrice,
    offerPrice,
    discountPercent,
    startDate,
    endDate,
    availableQuantity,
    description,
    image,
  } = req.body;

  let linkedProduce = null;
  if (produceId) {
    linkedProduce = await Produce.findById(produceId);
    if (!linkedProduce) {
      return res.status(404).json({ message: 'Linked product not found.' });
    }
    if (linkedProduce.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only create deals for your own products.' });
    }
  }

  const orig = Number(originalPrice ?? linkedProduce?.pricePerKg);
  const parsedDiscount =
    discountPercent !== undefined && discountPercent !== '' ? Number(discountPercent) : undefined;
  let parsedOffer =
    offerPrice !== undefined && offerPrice !== '' ? Number(offerPrice) : undefined;

  if (parsedOffer === undefined && parsedDiscount !== undefined && orig > 0) {
    if (parsedDiscount <= 0 || parsedDiscount >= 100) {
      return res.status(400).json({ message: 'Discount percentage must be between 1 and 99.' });
    }
    parsedOffer = Number((orig * (1 - parsedDiscount / 100)).toFixed(2));
  }

  const uploadedUrl = await resolveUploadedFileUrl(req.file);

  const deal = await Deal.create({
    farmer: req.user._id,
    produce: linkedProduce ? linkedProduce._id : null,
    productName: productName || linkedProduce?.name,
    category: category || linkedProduce?.category || 'Other Agricultural Produce',
    dealType,
    originalPrice: orig,
    offerPrice: parsedOffer,
    discountPercent: parsedDiscount,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    availableQuantity: Number(availableQuantity),
    description: description || linkedProduce?.description || '',
    image:
      uploadedUrl ||
      (image && image.trim()) ||
      linkedProduce?.image ||
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
  });

  await deal.populate('farmer', 'name location businessName');
  res.status(201).json({ message: 'Deal created successfully.', deal });
});

const updateDeal = asyncHandler(async (req, res) => {
  const deal = await Deal.findById(req.params.id);
  if (!deal) {
    return res.status(404).json({ message: 'Deal not found.' });
  }

  if (deal.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to update this deal.' });
  }

  const uploadedUrl = await resolveUploadedFileUrl(req.file);
  const fields = [
    'productName',
    'category',
    'dealType',
    'originalPrice',
    'offerPrice',
    'discountPercent',
    'startDate',
    'endDate',
    'availableQuantity',
    'description',
    'isActive',
    'image',
  ];

  for (const f of fields) {
    if (req.body[f] !== undefined) {
      if (['originalPrice', 'offerPrice', 'discountPercent', 'availableQuantity'].includes(f)) {
        deal[f] = Number(req.body[f]);
      } else if (['startDate', 'endDate'].includes(f)) {
        deal[f] = new Date(req.body[f]);
      } else if (f === 'isActive') {
        deal[f] = req.body[f] === true || req.body[f] === 'true';
      } else {
        deal[f] = req.body[f];
      }
    }
  }

  if (req.body.discountPercent !== undefined && req.body.offerPrice === undefined && deal.originalPrice > 0) {
    deal.offerPrice = Number((deal.originalPrice * (1 - deal.discountPercent / 100)).toFixed(2));
  }

  if (uploadedUrl) {
    deal.image = uploadedUrl;
  }

  await deal.save();
  res.json({ message: 'Deal updated successfully.', deal });
});

const deleteDeal = asyncHandler(async (req, res) => {
  const deal = await Deal.findById(req.params.id);
  if (!deal) {
    return res.status(404).json({ message: 'Deal not found.' });
  }

  if (deal.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to delete this deal.' });
  }

  await deal.deleteOne();
  res.json({ message: 'Deal deleted successfully.' });
});

module.exports = { getDeals, getMyDeals, createDeal, updateDeal, deleteDeal };

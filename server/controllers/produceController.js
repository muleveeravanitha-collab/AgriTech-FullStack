const Produce = require('../models/Produce');
const asyncHandler = require('../utils/asyncHandler');
const { resolveUploadedFileUrl } = require('../config/upload');

const DEFAULT_PRODUCE_IMAGES = {
  Vegetables:
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  'Fresh Vegetables':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  Fruits:
    'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
  Grains:
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
  Pulses:
    'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=800&q=80',
  'Dairy Products':
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
  Seeds:
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80',
  'Organic Products':
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
  'Other Agricultural Produce':
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
};

const getProduceList = asyncHandler(async (req, res) => {
  const { category, search, location, farmer, availableOnly, minPrice, maxPrice, sort, page, limit } =
    req.query;
  const filter = {};

  if (category && category !== 'All') {
    if (category === 'Vegetables' || category === 'Fresh Vegetables') {
      filter.category = { $in: ['Vegetables', 'Fresh Vegetables'] };
    } else {
      filter.category = category;
    }
  }
  if (location) {
    filter.location = { $regex: location.trim(), $options: 'i' };
  }
  if (farmer) {
    filter.farmer = farmer;
  }
  if (availableOnly === 'true') {
    filter.isAvailable = true;
    filter.availableQuantity = { $gt: 0 };
  }
  if (minPrice !== undefined && minPrice !== '' || maxPrice !== undefined && maxPrice !== '') {
    filter.pricePerKg = {};
    if (minPrice !== undefined && minPrice !== '') filter.pricePerKg.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.pricePerKg.$lte = Number(maxPrice);
  }
  if (search) {
    const q = search.trim();
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { location: { $regex: q, $options: 'i' } },
      { category: { $regex: q, $options: 'i' } },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { pricePerKg: 1 };
  else if (sort === 'price_desc') sortOption = { pricePerKg: -1 };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = limit ? Math.min(100, Math.max(1, Number(limit))) : 0;

  const total = await Produce.countDocuments(filter);
  let query = Produce.find(filter)
    .populate('farmer', 'name location village district state businessName phone')
    .sort(sortOption);

  if (limitNum > 0) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const products = await query;

  res.json({
    products,
    count: products.length,
    pagination: {
      page: pageNum,
      limit: limitNum || total,
      total,
      pages: limitNum > 0 ? Math.max(1, Math.ceil(total / limitNum)) : 1,
    },
  });
});

const getProduceById = asyncHandler(async (req, res) => {
  const product = await Produce.findById(req.params.id).populate(
    'farmer',
    'name location village district state businessName phone email farmDetails'
  );
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }
  res.json({ product });
});

const getMyProduce = asyncHandler(async (req, res) => {
  const products = await Produce.find({ farmer: req.user._id }).sort({ createdAt: -1 });
  res.json({ products, count: products.length });
});

const createProduce = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    pricePerKg,
    availableQuantity,
    unit,
    description,
    location,
    harvestDate,
    organic,
    image,
  } = req.body;

  const uploadedUrl = await resolveUploadedFileUrl(req.file);
  const resolvedImage =
    uploadedUrl ||
    (image && image.trim()) ||
    DEFAULT_PRODUCE_IMAGES[category] ||
    DEFAULT_PRODUCE_IMAGES['Other Agricultural Produce'];

  const product = await Produce.create({
    farmer: req.user._id,
    name,
    category,
    pricePerKg: Number(pricePerKg),
    availableQuantity: Number(availableQuantity),
    unit: unit || 'kg',
    description,
    location: location || req.user.location || 'India',
    harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
    organic: organic !== undefined ? organic === true || organic === 'true' : true,
    isAvailable: Number(availableQuantity) > 0,
    image: resolvedImage,
  });

  await product.populate('farmer', 'name location businessName phone');
  res.status(201).json({ message: 'Product created successfully.', product });
});

const updateProduce = asyncHandler(async (req, res) => {
  const product = await Produce.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  if (product.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to update this product.' });
  }

  const uploadedUrl = await resolveUploadedFileUrl(req.file);
  const updatableFields = [
    'name',
    'category',
    'pricePerKg',
    'availableQuantity',
    'unit',
    'description',
    'location',
    'harvestDate',
    'organic',
    'isAvailable',
    'image',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      if (field === 'pricePerKg' || field === 'availableQuantity') {
        product[field] = Number(req.body[field]);
      } else if (field === 'harvestDate') {
        product[field] = new Date(req.body[field]);
      } else if (field === 'organic' || field === 'isAvailable') {
        product[field] = req.body[field] === true || req.body[field] === 'true';
      } else {
        product[field] = req.body[field];
      }
    }
  }

  if (uploadedUrl) {
    product.image = uploadedUrl;
  }

  if (req.body.availableQuantity !== undefined && Number(req.body.availableQuantity) > 0 && req.body.isAvailable === undefined) {
    product.isAvailable = true;
  }

  await product.save();
  await product.populate('farmer', 'name location businessName phone');
  res.json({ message: 'Product updated successfully.', product });
});

const deleteProduce = asyncHandler(async (req, res) => {
  const product = await Produce.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  if (product.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to delete this product.' });
  }

  await product.deleteOne();
  res.json({ message: 'Product deleted successfully.' });
});

module.exports = {
  getProduceList,
  getProduceById,
  getMyProduce,
  createProduce,
  updateProduce,
  deleteProduce,
};

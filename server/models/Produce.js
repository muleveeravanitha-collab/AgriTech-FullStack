const mongoose = require('mongoose');

const PRODUCE_CATEGORIES = [
  'Vegetables',
  'Fresh Vegetables',
  'Fruits',
  'Grains',
  'Pulses',
  'Dairy Products',
  'Seeds',
  'Organic Products',
  'Other Agricultural Produce',
];

const produceSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: PRODUCE_CATEGORIES,
        message: 'Invalid produce category',
      },
    },
    pricePerKg: {
      type: Number,
      required: [true, 'Price per kg is required'],
      min: [0.01, 'Price per kg must be positive'],
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
    },
    unit: {
      type: String,
      default: 'kg',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [1200, 'Description cannot exceed 1200 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    harvestDate: {
      type: Date,
      default: Date.now,
    },
    image: {
      type: String,
      default: '',
    },
    organic: {
      type: Boolean,
      default: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

produceSchema.pre('save', function syncAvailability(next) {
  if (this.availableQuantity <= 0) {
    this.isAvailable = false;
  }
  next();
});

produceSchema.index({ name: 'text', description: 'text', location: 'text' });
produceSchema.index({ category: 1, isAvailable: 1, pricePerKg: 1 });
produceSchema.index({ farmer: 1, createdAt: -1 });

module.exports = mongoose.model('Produce', produceSchema);
module.exports.PRODUCE_CATEGORIES = PRODUCE_CATEGORIES;

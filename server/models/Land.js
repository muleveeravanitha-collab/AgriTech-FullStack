const mongoose = require('mongoose');

const landSchema = new mongoose.Schema(
  {
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Landowner reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Land title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    acreage: {
      type: Number,
      required: [true, 'Acreage is required'],
      min: [0.1, 'Acreage must be at least 0.1 acres'],
    },
    soilType: {
      type: String,
      required: [true, 'Soil type is required'],
      trim: true,
    },
    waterAvailability: {
      type: String,
      required: [true, 'Water availability is required'],
      trim: true,
    },
    electricityAvailability: {
      type: String,
      trim: true,
      default: 'Available (3-Phase)',
    },
    landType: {
      type: String,
      trim: true,
      default: 'Irrigated Farmland',
    },
    leaseDuration: {
      type: String,
      trim: true,
      default: '6 - 36 Months',
    },
    rentalPrice: {
      type: Number,
      required: [true, 'Rental price is required'],
      min: [1, 'Rental price must be positive'],
    },
    pricePeriod: {
      type: String,
      enum: ['month', 'season', 'year'],
      default: 'month',
    },
    images: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

landSchema.index({ title: 'text', location: 'text', soilType: 'text', district: 'text', state: 'text' });
landSchema.index({ isAvailable: 1, rentalPrice: 1, acreage: 1 });
landSchema.index({ landowner: 1, createdAt: -1 });

module.exports = mongoose.model('Land', landSchema);

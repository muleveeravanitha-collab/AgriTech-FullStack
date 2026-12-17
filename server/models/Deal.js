const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
    },
    produce: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Produce',
      default: null,
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      default: 'Other Agricultural Produce',
      trim: true,
    },
    dealType: {
      type: String,
      enum: {
        values: ['daily', 'weekly'],
        message: 'Deal type must be daily or weekly',
      },
      required: [true, 'Deal type is required'],
    },
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required'],
      min: [0.01, 'Original price must be positive'],
    },
    offerPrice: {
      type: Number,
      required: [true, 'Offer price is required'],
      min: [0.01, 'Offer price must be positive'],
    },
    discountPercent: {
      type: Number,
      min: 1,
      max: 99,
      default: 0,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
    },
    image: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

dealSchema.virtual('isExpired').get(function computeIsExpired() {
  return Boolean(this.endDate && new Date(this.endDate) < new Date());
});

dealSchema.pre('validate', function computeDiscount(next) {
  // Allow creating/updating a deal using discountPercent when offerPrice is omitted.
  if (
    (this.offerPrice === undefined || this.offerPrice === null || Number.isNaN(this.offerPrice)) &&
    this.originalPrice > 0 &&
    this.discountPercent > 0 &&
    this.discountPercent < 100
  ) {
    this.offerPrice = Number(
      (this.originalPrice * (1 - this.discountPercent / 100)).toFixed(2)
    );
  }

  if (this.offerPrice >= this.originalPrice) {
    this.invalidate('offerPrice', 'Offer price must be lower than original price');
  } else if (this.originalPrice > 0) {
    this.discountPercent = Math.round(
      ((this.originalPrice - this.offerPrice) / this.originalPrice) * 100
    );
  }
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
  next();
});

dealSchema.index({ dealType: 1, isActive: 1, endDate: 1 });
dealSchema.index({ farmer: 1, createdAt: -1 });

module.exports = mongoose.model('Deal', dealSchema);

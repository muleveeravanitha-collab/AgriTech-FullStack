const mongoose = require('mongoose');

const LEASE_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Active',
  'Completed',
  'Cancelled',
];

const leaseSchema = new mongoose.Schema(
  {
    land: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      required: [true, 'Land reference is required'],
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
    },
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Landowner reference is required'],
    },
    durationMonths: {
      type: Number,
      required: [true, 'Duration in months is required'],
      min: [1, 'Duration must be at least 1 month'],
    },
    proposedStartDate: {
      type: Date,
      required: [true, 'Proposed start date is required'],
    },
    intendedCrop: {
      type: String,
      required: [true, 'Intended crop/use is required'],
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: LEASE_STATUSES,
      default: 'Pending',
    },
    landownerNote: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

leaseSchema.index({ farmer: 1, status: 1 });
leaseSchema.index({ landowner: 1, status: 1 });

module.exports = mongoose.model('Lease', leaseSchema);
module.exports.LEASE_STATUSES = LEASE_STATUSES;

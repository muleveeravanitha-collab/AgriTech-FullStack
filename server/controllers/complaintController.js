const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');
const { generateComplaintId } = require('../utils/idGenerator');

const createComplaint = asyncHandler(async (req, res) => {
  const { subject, category, description } = req.body;

  const complaint = await Complaint.create({
    complaintId: generateComplaintId(),
    user: req.user._id,
    userRole: req.user.role,
    subject,
    category: category || 'Other',
    description,
    status: 'Submitted',
  });

  res.status(201).json({
    message: `Complaint submitted successfully. Tracking ID: ${complaint.complaintId}`,
    complaint,
  });
});

const getMyComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ complaints, count: complaints.length });
});

const trackComplaint = asyncHandler(async (req, res) => {
  const { code } = req.params;
  const complaint = await Complaint.findOne({ complaintId: code.trim().toUpperCase() }).populate(
    'user',
    'name email role'
  );
  if (!complaint) {
    return res.status(404).json({ message: 'No complaint found with that tracking ID.' });
  }

  if (complaint.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this complaint.' });
  }

  res.json({ complaint });
});

const updateComplaintStatus = asyncHandler(async (req, res) => {
  const { status, adminResponse } = req.body;
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ message: 'Complaint not found.' });
  }

  if (status) complaint.status = status;
  if (adminResponse !== undefined) complaint.adminResponse = adminResponse;
  if (status === 'Resolved' || status === 'Closed') {
    complaint.resolvedAt = new Date();
  }

  await complaint.save();
  await complaint.populate('user', 'name email role');
  res.json({ message: 'Complaint updated successfully.', complaint });
});

module.exports = { createComplaint, getMyComplaints, trackComplaint, updateComplaintStatus };

const express = require('express');
const {
  createComplaint,
  getMyComplaints,
  trackComplaint,
  updateComplaintStatus,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createComplaint);
router.get('/my', protect, getMyComplaints);
router.get('/track/:code', protect, trackComplaint);
router.patch('/:id/status', protect, authorize('admin'), updateComplaintStatus);

module.exports = router;

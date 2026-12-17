const express = require('express');
const {
  createLeaseRequest,
  getMyLeaseRequests,
  getIncomingLeaseRequests,
  updateLeaseStatus,
} = require('../controllers/leaseController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorize('farmer', 'admin'), createLeaseRequest);
router.get('/my', protect, authorize('farmer', 'admin'), getMyLeaseRequests);
router.get('/incoming', protect, authorize('landowner', 'admin'), getIncomingLeaseRequests);
router.patch('/:id/status', protect, updateLeaseStatus);

module.exports = router;

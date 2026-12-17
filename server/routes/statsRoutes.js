const express = require('express');
const { getPublicStats, getFarmerAnalytics } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/public', getPublicStats);
router.get('/farmer', protect, authorize('farmer', 'admin'), getFarmerAnalytics);

module.exports = router;

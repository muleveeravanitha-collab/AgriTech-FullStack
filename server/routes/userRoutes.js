const express = require('express');
const { getProfile, updateProfile, getMyNotifications } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/notifications', protect, getMyNotifications);

module.exports = router;

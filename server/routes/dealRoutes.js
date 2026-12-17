const express = require('express');
const {
  getDeals,
  getMyDeals,
  createDeal,
  updateDeal,
  deleteDeal,
} = require('../controllers/dealController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../config/upload');

const router = express.Router();

router.get('/', getDeals);
router.get('/my', protect, authorize('farmer', 'admin'), getMyDeals);
router.post('/', protect, authorize('farmer', 'admin'), upload.single('imageFile'), createDeal);
router.put('/:id', protect, authorize('farmer', 'admin'), upload.single('imageFile'), updateDeal);
router.delete('/:id', protect, authorize('farmer', 'admin'), deleteDeal);

module.exports = router;

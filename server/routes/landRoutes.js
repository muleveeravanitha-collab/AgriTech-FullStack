const express = require('express');
const {
  getLands,
  getLandById,
  getMyLands,
  createLand,
  updateLand,
  deleteLand,
} = require('../controllers/landController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../config/upload');

const router = express.Router();

router.get('/', getLands);
router.get('/my', protect, authorize('landowner', 'admin'), getMyLands);
router.get('/:id', getLandById);
router.post('/', protect, authorize('landowner', 'admin'), upload.array('imageFiles', 4), createLand);
router.put('/:id', protect, authorize('landowner', 'admin'), upload.array('imageFiles', 4), updateLand);
router.delete('/:id', protect, authorize('landowner', 'admin'), deleteLand);

module.exports = router;

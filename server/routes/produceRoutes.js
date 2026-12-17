const express = require('express');
const {
  getProduceList,
  getProduceById,
  getMyProduce,
  createProduce,
  updateProduce,
  deleteProduce,
} = require('../controllers/produceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../config/upload');

const router = express.Router();

router.get('/', getProduceList);
router.get('/my', protect, authorize('farmer', 'admin'), getMyProduce);
router.get('/:id', getProduceById);
router.post('/', protect, authorize('farmer', 'admin'), upload.single('imageFile'), createProduce);
router.put('/:id', protect, authorize('farmer', 'admin'), upload.single('imageFile'), updateProduce);
router.delete('/:id', protect, authorize('farmer', 'admin'), deleteProduce);

module.exports = router;

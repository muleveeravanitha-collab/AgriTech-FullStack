const express = require('express');
const {
  createOrder,
  getMyOrders,
  getIncomingOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('customer', 'agricultural_shop', 'juice_business', 'goshala', 'farmer', 'admin'),
  createOrder
);
router.get('/my', protect, getMyOrders);
router.get('/incoming', protect, authorize('farmer', 'admin'), getIncomingOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, updateOrderStatus);

module.exports = router;

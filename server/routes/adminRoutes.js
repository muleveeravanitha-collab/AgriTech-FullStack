const express = require('express');
const {
  getAdminOverview,
  getUsers,
  toggleUserStatus,
  deleteUser,
  getAllOrders,
  getAllComplaints,
  getAllLeases,
  getAllDeals,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getUsers);
router.patch('/users/:id/toggle', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/orders', getAllOrders);
router.get('/complaints', getAllComplaints);
router.get('/leases', getAllLeases);
router.get('/deals', getAllDeals);

module.exports = router;

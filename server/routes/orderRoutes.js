const express = require('express');
const {
  createOrder,
  getOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorizeRoles('Customer'), createOrder);
router.get('/', protect, getOrders);
router.put('/:id/status', protect, authorizeRoles('RestaurantOwner', 'DeliveryPartner', 'Admin'), updateOrderStatus);

module.exports = router;
const express = require('express');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, authorizeRoles('Admin'));

router.get('/users', async (req, res) => {
  res.json(await User.find().select('-password').sort({ createdAt: -1 }));
});

router.get('/restaurants', async (req, res) => {
  res.json(await Restaurant.find().populate('owner', 'name email').sort({ createdAt: -1 }));
});

router.get('/orders', async (req, res) => {
  res.json(await Order.find().populate('customer', 'name email').populate('restaurant', 'name').sort({ createdAt: -1 }));
});

router.get('/stats', async (req, res) => {
  const [users, restaurants, orders] = await Promise.all([
    User.countDocuments(),
    Restaurant.countDocuments(),
    Order.countDocuments(),
  ]);
  const [deliveredOrders, cancelledOrders, pendingOrders, revenue] = await Promise.all([
    Order.countDocuments({ orderStatus: 'Delivered' }),
    Order.countDocuments({ orderStatus: 'Cancelled' }),
    Order.countDocuments({ orderStatus: { $nin: ['Delivered', 'Cancelled'] } }),
    Order.aggregate([
      { $match: { orderStatus: 'Delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);
  res.json({
    users,
    restaurants,
    orders,
    deliveredOrders,
    cancelledOrders,
    pendingOrders,
    revenue: revenue[0]?.total || 0,
  });
});

router.put('/users/:id/status', async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
  await user.save();
  res.json(user);
});

module.exports = router;

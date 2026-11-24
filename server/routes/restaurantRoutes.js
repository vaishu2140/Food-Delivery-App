const express = require('express');
const User = require('../models/User');
const {
  createRestaurant,
  getAllRestaurants,
  addMenuItem,
  getRestaurantMenu,
  getOwnedRestaurant,
  getAllMenuItems,
  updateMenuItem,
  deleteMenuItem,
  updateRestaurant,
} = require('../controllers/restaurantController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getAllRestaurants);
router.get('/menu/all', getAllMenuItems);
router.get('/delivery-partners', protect, authorizeRoles('RestaurantOwner', 'Admin'), async (req, res) => {
  res.json(await User.find({ role: 'DeliveryPartner', isActive: { $ne: false } }).select('_id name phone email'));
});
router.get('/:id/menu', getRestaurantMenu);

// Protected routes (Only RestaurantOwners can create restaurants or add menus)
router.get('/mine', protect, authorizeRoles('RestaurantOwner'), getOwnedRestaurant);
router.put('/mine', protect, authorizeRoles('RestaurantOwner'), updateRestaurant);
router.post('/', protect, authorizeRoles('RestaurantOwner'), createRestaurant);
router.post('/:id/menu', protect, authorizeRoles('RestaurantOwner'), addMenuItem);
router.put('/menu/:itemId', protect, authorizeRoles('RestaurantOwner'), updateMenuItem);
router.delete('/menu/:itemId', protect, authorizeRoles('RestaurantOwner'), deleteMenuItem);

module.exports = router;
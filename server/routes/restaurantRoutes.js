const express = require('express');
const {
  createRestaurant,
  getAllRestaurants,
  addMenuItem,
  getRestaurantMenu,
} = require('../controllers/restaurantController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getAllRestaurants);
router.get('/:id/menu', getRestaurantMenu);

// Protected routes (Only RestaurantOwners can create restaurants or add menus)
router.post('/', protect, authorizeRoles('RestaurantOwner'), createRestaurant);
router.post('/:id/menu', protect, authorizeRoles('RestaurantOwner'), addMenuItem);

module.exports = router;
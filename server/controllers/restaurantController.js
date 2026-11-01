const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

// @desc    Create a new restaurant (Restricted to RestaurantOwners)
// @route   POST /api/restaurants
// @access  Private
const createRestaurant = async (req, res) => {
  try {
    const { name, cuisine, address, coordinates } = req.body;

    // Check if user already owns a restaurant
    const existingRestaurant = await Restaurant.findOne({ owner: req.user._id });
    if (existingRestaurant) {
      return res.status(400).json({ message: 'User can only own one restaurant profile' });
    }

    const restaurant = await Restaurant.create({
      name,
      owner: req.user._id,
      cuisine,
      address,
      location: {
        type: 'Point',
        coordinates: coordinates, // [longitude, latitude]
      },
    });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all restaurants (Public discovery)
// @route   GET /api/restaurants
// @access  Public
const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ isOpen: true });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add menu item to a restaurant (Restricted to Restaurant Owner)
// @route   POST /api/restaurants/:id/menu
// @access  Private
const addMenuItem = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const restaurantId = req.params.id;

    // Verify restaurant exists and belongs to logged-in owner
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add menu items to this restaurant' });
    }

    const menuItem = await MenuItem.create({
      restaurant: restaurantId,
      name,
      description,
      price,
      category,
    });

    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get menu items for a specific restaurant
// @route   GET /api/restaurants/:id/menu
// @access  Public
const getRestaurantMenu = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ restaurant: req.params.id, isAvailable: true });
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createRestaurant,
  getAllRestaurants,
  addMenuItem,
  getRestaurantMenu,
};
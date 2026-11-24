const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

// @desc    Create a new restaurant (Restricted to RestaurantOwners)
// @route   POST /api/restaurants
// @access  Private
const createRestaurant = async (req, res) => {
  try {
    const { name, cuisine, address, coordinates, imageUrl, rating, deliveryTime, priceRange, offer } = req.body;
    if (!String(name || '').trim() || !String(address || '').trim()) {
      return res.status(400).json({ message: 'Restaurant name and address are required' });
    }
    if (!Array.isArray(coordinates) || coordinates.length !== 2 ||
      !coordinates.every((value) => Number.isFinite(Number(value)))) {
      return res.status(400).json({ message: 'Valid longitude and latitude coordinates are required' });
    }
    const longitude = Number(coordinates[0]);
    const latitude = Number(coordinates[1]);
    if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
      return res.status(400).json({ message: 'Invalid restaurant coordinates' });
    }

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
        coordinates: [longitude, latitude],
      },
      imageUrl,
      rating,
      deliveryTime,
      priceRange,
      offer,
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
    const { longitude, latitude, radiusKm, q, cuisine, rating } = req.query;
    let restaurants;

    if (longitude !== undefined && latitude !== undefined) {
      const lng = Number(longitude);
      const lat = Number(latitude);
      const radius = Number(radiusKm) > 0 ? Number(radiusKm) : 25;

      if (Number.isFinite(lng) && Number.isFinite(lat)) {
        restaurants = await Restaurant.find({
          isOpen: true,
          location: {
            $near: {
              $geometry: { type: 'Point', coordinates: [lng, lat] },
              $maxDistance: radius * 1000,
            },
          },
        });
      }
    }

    restaurants ||= await Restaurant.find({ isOpen: true });
    if (q || cuisine || rating) {
      const query = { isOpen: true };
      if (q) {
        query.$or = [
          { name: { $regex: q, $options: 'i' } },
          { address: { $regex: q, $options: 'i' } },
          { cuisine: { $regex: q, $options: 'i' } },
        ];
      }
      if (cuisine) query.cuisine = { $regex: cuisine, $options: 'i' };
      if (rating && Number(rating) > 0) query.rating = { $gte: Number(rating) };
      restaurants = await Restaurant.find(query);
    }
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
    const { name, description, price, category, imageUrl, isVeg, rating } = req.body;
    const restaurantId = req.params.id;
    const numericPrice = Number(price);
    if (!String(name || '').trim() || !String(category || '').trim() ||
      !Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ message: 'Name, category and a valid positive price are required' });
    }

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
      price: numericPrice,
      category,
      imageUrl,
      isVeg,
      rating,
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

const getOwnedRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllMenuItems = async (req, res) => {
  try {
    const { q, category, isVeg, maxPrice, minRating } = req.query;
    const query = { isAvailable: true };
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }
    if (category) query.category = { $regex: category, $options: 'i' };
    if (isVeg === 'true') query.isVeg = true;
    if (isVeg === 'false') query.isVeg = false;
    if (maxPrice && Number(maxPrice) > 0) query.price = { $lte: Number(maxPrice) };
    if (minRating && Number(minRating) > 0) query.rating = { $gte: Number(minRating) };
    const menuItems = await MenuItem.find(query)
      .populate('restaurant', 'name address cuisine location isOpen')
      .sort({ createdAt: -1 });
    res.json(menuItems.filter((item) => item.restaurant?.isOpen));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    const restaurant = await Restaurant.findOne({ _id: item.restaurant, owner: req.user._id });
    if (!restaurant) return res.status(403).json({ message: 'Not authorized' });
    const allowed = ['name', 'description', 'price', 'category', 'imageUrl', 'isVeg', 'rating', 'isAvailable'];
    for (const field of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        item[field] = req.body[field];
      }
    }
    if (item.price !== undefined && (!Number.isFinite(Number(item.price)) || Number(item.price) <= 0)) {
      return res.status(400).json({ message: 'Price must be greater than zero' });
    }
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    const restaurant = await Restaurant.findOne({ _id: item.restaurant, owner: req.user._id });
    if (!restaurant) return res.status(403).json({ message: 'Not authorized' });
    await item.deleteOne();
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const allowed = ['name', 'cuisine', 'address', 'location', 'imageUrl', 'rating', 'deliveryTime', 'priceRange', 'offer', 'isOpen'];
    for (const field of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        restaurant[field] = req.body[field];
      }
    }
    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createRestaurant,
  getAllRestaurants,
  getOwnedRestaurant,
  getAllMenuItems,
  addMenuItem,
  getRestaurantMenu,
  updateMenuItem,
  deleteMenuItem,
  updateRestaurant,
};
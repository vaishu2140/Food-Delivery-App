const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// @desc    Create a new order (Restricted to Customers)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }

    let totalAmount = 0;
    const validatedItems = [];

    // CRITICAL SECURITY RULE: Never trust client-side prices.
    // Fetch live prices directly from the database for each menu item.
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({ message: `Menu item not found or unavailable` });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      validatedItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: menuItem.price, // Save a permanent snapshot of the price
      });
    }

    const order = await Order.create({
      customer: req.user._id,
      restaurant: restaurantId,
      items: validatedItems,
      totalAmount,
      deliveryAddress,
      orderStatus: 'Placed',
      paymentStatus: 'Pending',
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get orders for the logged-in user (Customer, RestaurantOwner, or DeliveryPartner)
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'Customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'DeliveryPartner') {
      query.deliveryPartner = req.user._id;
    } else if (req.user.role === 'RestaurantOwner') {
      // Find restaurants owned by this user first
      const restaurant = await require('../models/Restaurant').findOne({ owner: req.user._id });
      if (!restaurant) {
        return res.json([]);
      }
      query.restaurant = restaurant._id;
    }

    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .populate('restaurant', 'name address')
      .populate('items.menuItem', 'name price')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update order status (RestaurantOwner or DeliveryPartner)
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, deliveryPartnerId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (orderStatus) {
      order.orderStatus = orderStatus;
    }

    if (deliveryPartnerId) {
      order.deliveryPartner = deliveryPartnerId;
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
};
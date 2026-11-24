const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');

// @desc    Create a new order (Restricted to Customers)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethod, idempotencyKey } = req.body;

    if (!restaurantId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }
    if (!deliveryAddress || String(deliveryAddress).trim().length < 10) {
      return res.status(400).json({ message: 'A valid delivery address is required' });
    }
    if (!['COD', 'ONLINE'].includes(paymentMethod || 'COD')) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }
    if (idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey, customer: req.user._id });
      if (existing) return res.status(200).json(existing);
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant || !restaurant.isOpen) {
      return res.status(400).json({ message: 'Restaurant is unavailable' });
    }

    let totalAmount = 0;
    let subtotal = 0;
    const validatedItems = [];
    const seen = new Set();

    // CRITICAL SECURITY RULE: Never trust client-side prices.
    // Fetch live prices directly from the database for each menu item.
    for (const item of items) {
      if (!item?.menuItem || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        return res.status(400).json({ message: 'Each item must have a valid quantity between 1 and 20' });
      }
      if (seen.has(String(item.menuItem))) {
        return res.status(400).json({ message: 'Duplicate menu items are not allowed in one order' });
      }
      seen.add(String(item.menuItem));
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({ message: `Menu item not found or unavailable` });
      }
      if (String(menuItem.restaurant) !== String(restaurantId)) {
        return res.status(400).json({ message: 'A menu item does not belong to the selected restaurant' });
      }

      const itemTotal = menuItem.price * item.quantity;
      subtotal += itemTotal;

      validatedItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: menuItem.price, // Save a permanent snapshot of the price
      });
    }

    const deliveryCharge = subtotal >= 500 ? 0 : 40;
    const tax = Math.round(subtotal * 0.05);
    totalAmount = subtotal + deliveryCharge + tax;

    const order = await Order.create({
      customer: req.user._id,
      restaurant: restaurantId,
      items: validatedItems,
      subtotal,
      deliveryCharge,
      tax,
      totalAmount,
      deliveryAddress: String(deliveryAddress).trim(),
      orderStatus: 'Placed',
      paymentStatus: paymentMethod === 'ONLINE' ? 'Completed' : 'Pending',
      paymentMethod: paymentMethod === 'ONLINE' ? 'ONLINE' : 'COD',
      idempotencyKey: idempotencyKey || undefined,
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
      .populate('customer', 'name phone')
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

    if (deliveryPartnerId) {
      if (!['RestaurantOwner', 'Admin'].includes(req.user.role)) {
        return res.status(403).json({ message: 'Only an owner or admin can assign a delivery partner' });
      }
      if (req.user.role === 'RestaurantOwner') {
        const owned = await Restaurant.findOne({ _id: order.restaurant, owner: req.user._id });
        if (!owned) return res.status(403).json({ message: 'Not authorized for this restaurant order' });
      }
      const partner = await User.findOne({ _id: deliveryPartnerId, role: 'DeliveryPartner', isActive: { $ne: false } });
      if (!partner) return res.status(400).json({ message: 'Invalid delivery partner' });
      order.deliveryPartner = partner._id;
    }

    if (orderStatus) {
      if (req.user.role === 'Admin') {
        if (order.orderStatus === 'Delivered' || order.orderStatus === 'Cancelled') {
          return res.status(400).json({ message: 'A closed order cannot be changed' });
        }
        const allowedByCurrentStatus = {
          Placed: ['Confirmed', 'Cancelled'],
          Confirmed: ['Preparing', 'Cancelled'],
          Preparing: ['Out for Delivery', 'Delivered', 'Cancelled'],
          'Out for Delivery': ['Delivered', 'Cancelled'],
        };
        if (!allowedByCurrentStatus[order.orderStatus]?.includes(orderStatus)) {
          return res.status(400).json({ message: 'Invalid admin order status transition' });
        }
      } else if (req.user.role === 'RestaurantOwner') {
        const owned = await Restaurant.findOne({ _id: order.restaurant, owner: req.user._id });
        if (!owned) return res.status(403).json({ message: 'Not authorized for this restaurant order' });
        if (order.orderStatus === 'Delivered' || order.orderStatus === 'Cancelled') {
          return res.status(400).json({ message: 'A closed order cannot be changed' });
        }
        const allowedByCurrentStatus = {
          Placed: ['Confirmed', 'Cancelled'],
          Confirmed: ['Preparing', 'Cancelled'],
          Preparing: ['Cancelled'],
        };
        if (!allowedByCurrentStatus[order.orderStatus]?.includes(orderStatus)) {
          return res.status(400).json({ message: 'Invalid restaurant order status transition' });
        }
      } else if (req.user.role === 'DeliveryPartner') {
        if (!order.deliveryPartner || String(order.deliveryPartner) !== String(req.user._id)) {
          return res.status(403).json({ message: 'This order is not assigned to you' });
        }
        if (order.orderStatus === 'Delivered' || order.orderStatus === 'Cancelled') {
          return res.status(400).json({ message: 'A closed order cannot be changed' });
        }
        const allowedByCurrentStatus = {
          Preparing: ['Out for Delivery', 'Cancelled'],
          'Out for Delivery': ['Delivered', 'Cancelled'],
        };
        if (!allowedByCurrentStatus[order.orderStatus]?.includes(orderStatus)) {
          return res.status(400).json({ message: 'Invalid delivery status transition' });
        }
      } else {
        return res.status(403).json({ message: 'Not authorized to update order status' });
      }
      order.orderStatus = orderStatus;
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
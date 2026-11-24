const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  restaurant: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Restaurant', 
    required: true 
  },
  items: [
    {
      menuItem: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'MenuItem', 
        required: true 
      },
      quantity: { 
        type: Number, 
        required: true, 
        min: 1 
      },
      price: { 
        type: Number, 
        required: true // Snapshot of price at the time of order
      }
    }
  ],
  totalAmount: { 
    type: Number, 
    required: true 
  },
  subtotal: { type: Number, default: 0 },
  deliveryCharge: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  idempotencyKey: { type: String, unique: true, sparse: true },
  deliveryAddress: { 
    type: String, 
    required: true 
  },
  deliveryPartner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  orderStatus: { 
    type: String, 
    enum: ['Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Placed' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['Pending', 'Completed', 'Failed'], 
    default: 'Pending' 
  },
  paymentMethod: {
    type: String,
    enum: ['COD', 'ONLINE'],
    default: 'COD'
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Order', orderSchema);
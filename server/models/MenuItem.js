const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  restaurant: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Restaurant', 
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  price: { 
    type: Number, 
    required: true 
  },
  category: { 
    type: String, 
    required: true // e.g., 'Starters', 'Main Course', 'Desserts'
  },
  imageUrl: {
    type: String,
    default: ''
  },
  isVeg: { type: Boolean, default: true },
  rating: { type: Number, default: 4.3, min: 0, max: 5 },
  isAvailable: { 
    type: Boolean, 
    default: true 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
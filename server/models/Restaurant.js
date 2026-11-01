const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  cuisine: [{ 
    type: String 
  }],
  address: { 
    type: String, 
    required: true 
  },
  location: {
    type: { 
      type: String, 
      enum: ['Point'], 
      default: 'Point' 
    },
    coordinates: { 
      type: [Number], 
      required: true // Format: [longitude, latitude]
    }
  },
  isOpen: { 
    type: Boolean, 
    default: true 
  }
}, { 
  timestamps: true 
});

// Create a 2dsphere index for geospatial queries (finding nearby restaurants)
restaurantSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Restaurant', restaurantSchema);
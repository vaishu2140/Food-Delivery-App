const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

// Load environment variables from .env file
dotenv.config();

const app = express();
const apiOrigin = process.env.API_ORIGIN || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5000';

// Security & Utility Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((value) => value.trim()) : true,
  credentials: true,
}));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",    // needed for type="text/babel" inline script
          "'unsafe-eval'",      // needed for Babel transpiler at runtime
          "https://unpkg.com",
          "https://cdn.jsdelivr.net",
          "https://cdn.tailwindcss.com",
        ],
        styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
        imgSrc:   ["'self'", "data:", "https:"],
        connectSrc: ["'self'", apiOrigin],
        fontSrc:  ["'self'", "https:", "data:"],
      },
    },
  })
);

// Database Connection Function
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
};

connectDB();

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// EXPLICIT ROOT ROUTE: Force Express to serve index.html at http://localhost:5000
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Status Route
app.get('/api/status', (req, res) => {
  res.send('Food Delivery API is running successfully...');
});

// Route Middlewares
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const restaurantRoutes = require('./routes/restaurantRoutes');
app.use('/api/restaurants', restaurantRoutes);

const orderRoutes = require('./routes/orderRoutes');
app.use('/api/orders', orderRoutes);

const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// Define Port & Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
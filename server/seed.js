require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const MenuItem = require('./models/MenuItem');

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const demoUsers = [
    ['customer1@foodapp.com', 'Customer One', 'Customer', '9876500001'],
    ['customer2@foodapp.com', 'Customer Two', 'Customer', '9876500002'],
    ['restaurant@foodapp.com', 'Restaurant Owner', 'RestaurantOwner', '9876500003'],
    ['delivery@foodapp.com', 'Delivery Partner', 'DeliveryPartner', '9876500004'],
    ['admin@foodapp.com', 'Admin User', 'Admin', '9876500005'],
  ];

  const users = {};
  for (const [email, name, role, phone] of demoUsers) {
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name,
        email,
        phone,
        role,
        password: await bcrypt.hash(role === 'Admin' ? 'Admin@123' : 'Food@123', 10),
      });
    } else {
      user.name = name;
      user.phone = phone;
      user.role = role;
      user.isActive = true;
      user.password = await bcrypt.hash(role === 'Admin' ? 'Admin@123' : 'Food@123', 10);
      await user.save();
    }
    users[email] = user;
  }

  const restaurants = [
    ['Spice Delight', 'Pune', [73.8567, 18.5204], ['Indian', 'Biryani', 'North Indian'], 'photo-1567188040759-fb8a883dc6d8', '50% OFF'],
    ['Burger House', 'Pune', [73.8546, 18.5240], ['Burgers', 'Fries', 'Beverages'], 'photo-1550547660-d9450f859349', '20% OFF'],
    ['South Spice', 'Pune', [73.8610, 18.5150], ['South Indian', 'Dosa', 'Idli'], 'photo-1630383249896-424e482df921', 'Free delivery'],
    ['Chinese Wok', 'Pune', [73.8490, 18.5300], ['Chinese', 'Noodles', 'Fried Rice'], 'photo-1563245372-f21724e3856d', '25% OFF'],
    ['Pizza Corner', 'Pune', [73.8650, 18.5120], ['Pizza', 'Pasta'], 'photo-1574071318508-1cdbab80d002', 'Buy 1 Get 1'],
    ['Sweet Cravings', 'Pune', [73.8730, 18.5250], ['Desserts', 'Cakes', 'Ice Cream'], 'photo-1551024506-0bccd828d307', '15% OFF'],
    ['Punjabi Tadka', 'Pune', [73.8460, 18.5070], ['North Indian', 'Dal', 'Paneer'], 'photo-1547592180-85f173990554', '30% OFF'],
    ['Healthy Bowl', 'Pune', [73.8350, 18.5210], ['Salads', 'Healthy Food'], 'photo-1540420773420-3366772f4999', 'Free delivery'],
    ['Royal Biryani', 'Pune', [73.8800, 18.5180], ['Biryani', 'Kebabs'], 'photo-1563379926898-05f4575a45d8', '40% OFF'],
    ['Street Food Hub', 'Pune', [73.8290, 18.5320], ['Snacks', 'Chaat', 'Vada Pav'], 'photo-1601050690597-df0568f70950', 'Rs. 100 OFF'],
  ];

  const owner = users['restaurant@foodapp.com'];
  const restaurantDocs = [];
  for (let i = 0; i < restaurants.length; i++) {
    const [name, address, coordinates, cuisine, photo, offer] = restaurants[i];
    let restaurant = await Restaurant.findOne({ name });
    if (!restaurant) {
      restaurant = await Restaurant.create({
        name,
        owner: i === 0 ? owner._id : owner._id,
        address,
        cuisine,
        location: { type: 'Point', coordinates },
        imageUrl: image(photo),
        rating: 4.1 + (i % 8) * 0.1,
        deliveryTime: `${25 + i * 3}-${35 + i * 3} min`,
        priceRange: i % 2 ? 'Rs. 300 for two' : 'Rs. 250 for two',
        offer,
      });
    }
    restaurantDocs.push(restaurant);
  }

  const menuSeed = [
    ['Dal Tadka', 'Yellow lentils tempered with spices', 180, 'North Indian', 'photo-1546833999-b9f581a1996d', true],
    ['Paneer Butter Masala', 'Paneer in rich tomato gravy', 260, 'North Indian', 'photo-1567188040759-fb8a883dc6d8', true],
    ['Chicken Biryani', 'Fragrant rice with spiced chicken', 320, 'Biryani', 'photo-1563379926898-05f4575a45d8', false],
    ['Veg Biryani', 'Fragrant rice with garden vegetables', 220, 'Biryani', 'photo-1642821373181-696a54913e93', true],
    ['Masala Dosa', 'Crispy dosa with spiced potato filling', 160, 'South Indian', 'photo-1630383249896-424e482df921', true],
    ['Idli Sambar', 'Soft idli served with sambar', 120, 'South Indian', 'photo-1589301760014-d929f3979dbc', true],
    ['Classic Burger', 'Grilled patty with fresh vegetables', 180, 'Burger', 'photo-1550547660-d9450f859349', true],
    ['Cheese Burger', 'Cheese burger with house sauce', 220, 'Burger', 'photo-1568901346375-23c9450c58cd', true],
    ['Pizza', 'Loaded cheese pizza', 350, 'Pizza', 'photo-1574071318508-1cdbab80d002', true],
    ['Veg Hakka Noodles', 'Wok-tossed noodles and vegetables', 190, 'Chinese', 'photo-1563245372-f21724e3856d', true],
    ['Fried Rice', 'Chinese-style rice with vegetables', 210, 'Chinese', 'photo-1603133872878-684f208fb84b', true],
    ['Pav Bhaji', 'Buttery vegetable mash with pav', 150, 'Snacks', 'photo-1626132647523-66f5bf380027', true],
    ['Momos', 'Steamed dumplings with spicy sauce', 140, 'Momos', 'photo-1496116218417-1a781b1c416c', true],
    ['Gulab Jamun', 'Traditional warm Indian dessert', 100, 'Desserts', 'photo-1666190092159-3171cf0fbb12', true],
    ['Cold Coffee', 'Chilled creamy coffee', 130, 'Beverages', 'photo-1461023058943-07fcbe16d735', true],
  ];

  for (let i = 0; i < menuSeed.length; i++) {
    const [name, description, price, category, photo, isVeg] = menuSeed[i];
    const restaurant = restaurantDocs[i % restaurantDocs.length];
    const exists = await MenuItem.findOne({ restaurant: restaurant._id, name });
    if (!exists) {
      await MenuItem.create({
        restaurant: restaurant._id,
        name,
        description,
        price,
        category,
        imageUrl: image(photo),
        isVeg,
        rating: 4.2 + (i % 7) * 0.1,
      });
    }
  }

  console.log('Seed completed: 5 users, 10 restaurants and 15 menu items.');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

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
    ['Dal Tadka', 'Yellow lentils tempered with spices', 180, 'North Indian', 'photo-1546833999-b9f581a1996d', true, 'Spice Delight'],
    ['Paneer Butter Masala', 'Paneer in rich tomato gravy', 260, 'North Indian', 'photo-1567188040759-fb8a883dc6d8', true, 'Punjabi Tadka'],
    ['Dal Makhani', 'Slow-cooked black lentils finished with cream', 240, 'North Indian', 'photo-1546833999-b9f581a1996d', true, 'Punjabi Tadka'],
    ['Butter Naan', 'Soft naan brushed with butter', 55, 'North Indian', 'photo-1565557623262-b51c2513a641', true, 'Punjabi Tadka'],
    ['Palak Paneer', 'Paneer simmered in a mild spinach gravy', 250, 'North Indian', 'photo-1567188040759-fb8a883dc6d8', true, 'Punjabi Tadka'],
    ['Chicken Biryani', 'Fragrant rice with spiced chicken', 320, 'Biryani', 'photo-1563379926898-05f4575a45d8', false, 'Royal Biryani'],
    ['Veg Biryani', 'Fragrant rice with garden vegetables', 220, 'Biryani', 'photo-1642821373181-696a54913e93', true, 'Royal Biryani'],
    ['Masala Dosa', 'Crispy dosa with spiced potato filling', 160, 'South Indian', 'photo-1630383249896-424e482df921', true, 'South Spice'],
    ['Idli Sambar', 'Soft idli served with sambar', 120, 'South Indian', 'photo-1589301760014-d929f3979dbc', true, 'South Spice'],
    ['Plain Dosa', 'Golden crisp dosa served with chutney and sambar', 130, 'South Indian', 'photo-1630383249896-424e482df921', true, 'South Spice'],
    ['Mysore Dosa', 'Crisp dosa layered with a spicy Mysore chutney', 180, 'South Indian', 'photo-1630383249896-424e482df921', true, 'South Spice'],
    ['Medu Vada', 'Crisp lentil fritters served with sambar', 110, 'South Indian', 'photo-1589301760014-d929f3979dbc', true, 'South Spice'],
    ['Classic Burger', 'Grilled patty with fresh vegetables', 180, 'Burger', 'photo-1550547660-d9450f859349', true, 'Burger House'],
    ['Cheese Burger', 'Cheese burger with house sauce', 220, 'Burger', 'photo-1568901346375-23c9450c58cd', true, 'Burger House'],
    ['Veg Burger', 'Crispy vegetable patty with lettuce and sauce', 150, 'Burger', 'photo-1571091718767-18b5b1457add', true, 'Burger House'],
    ['Chicken Burger', 'Grilled chicken patty with house sauce', 240, 'Burger', 'photo-1568901346375-23c9450c58cd', false, 'Burger House'],
    ['French Fries', 'Crispy golden potato fries', 110, 'Sides', 'photo-1573080496219-bb080dd4f877', true, 'Burger House'],
    ['Pizza', 'Loaded cheese pizza', 350, 'Pizza', 'photo-1574071318508-1cdbab80d002', true, 'Pizza Corner'],
    ['Margherita Pizza', 'Classic tomato, mozzarella and basil pizza', 320, 'Pizza', 'photo-1574071318508-1cdbab80d002', true, 'Pizza Corner'],
    ['Farmhouse Pizza', 'Loaded pizza with fresh vegetables and cheese', 420, 'Pizza', 'photo-1571407970349-bc81e7e96d47', true, 'Pizza Corner'],
    ['Paneer Tikka Pizza', 'Tandoori paneer, peppers and melted cheese', 440, 'Pizza', 'photo-1579751626657-72bc17010498', true, 'Pizza Corner'],
    ['Garlic Bread', 'Toasted garlic bread with herbs', 160, 'Sides', 'photo-1619531040576-f9416740661b', true, 'Pizza Corner'],
    ['Creamy Alfredo Pasta', 'Pasta in a creamy herb sauce', 280, 'Pasta', 'photo-1473093295043-cdd812d0e601', true, 'Pizza Corner'],
    ['Veg Hakka Noodles', 'Wok-tossed noodles and vegetables', 190, 'Chinese', 'photo-1563245372-f21724e3856d', true, 'Chinese Wok'],
    ['Fried Rice', 'Chinese-style rice with vegetables', 210, 'Chinese', 'photo-1603133872878-684f208fb84b', true, 'Chinese Wok'],
    ['Schezwan Noodles', 'Spicy wok-tossed noodles with vegetables', 220, 'Noodles', 'photo-1569718212165-3a8278d5f624', true, 'Chinese Wok'],
    ['Veg Manchurian', 'Crispy vegetable balls in tangy sauce', 200, 'Chinese', 'photo-1512058564366-18510be2db19', true, 'Chinese Wok'],
    ['Spring Rolls', 'Crisp rolls filled with seasoned vegetables', 160, 'Chinese', 'photo-1544025162-d76694265947', true, 'Chinese Wok'],
    ['Pav Bhaji', 'Buttery vegetable mash with pav', 150, 'Snacks', 'photo-1626132647523-66f5bf380027', true, 'Street Food Hub'],
    ['Momos', 'Steamed dumplings with spicy sauce', 140, 'Momos', 'photo-1496116218417-1a781b1c416c', true, 'Chinese Wok'],
    ['Tandoori Momos', 'Smoky dumplings served with mint chutney', 190, 'Momos', 'photo-1496116218417-1a781b1c416c', true, 'Chinese Wok'],
    ['Vada Pav', 'Mumbai-style potato fritter in a soft bun', 45, 'Snacks', 'photo-1601050690597-df0568f70950', true, 'Street Food Hub'],
    ['Samosa', 'Crisp pastry filled with spiced potato', 40, 'Snacks', 'photo-1601050690597-df0568f70950', true, 'Street Food Hub'],
    ['Gulab Jamun', 'Traditional warm Indian dessert', 100, 'Desserts', 'photo-1666190092159-3171cf0fbb12', true, 'Sweet Cravings'],
    ['Chocolate Brownie', 'Rich chocolate brownie baked fresh', 160, 'Desserts', 'photo-1606313564200-e75d5e30476c', true, 'Sweet Cravings'],
    ['Vanilla Ice Cream', 'Creamy vanilla bean ice cream', 120, 'Desserts', 'photo-1563805042-7684c019e1cb', true, 'Sweet Cravings'],
    ['Chocolate Cake', 'Soft chocolate cake with ganache', 190, 'Cakes', 'photo-1578985545062-69928b1d9587', true, 'Sweet Cravings'],
    ['Cold Coffee', 'Chilled creamy coffee', 130, 'Beverages', 'photo-1461023058943-07fcbe16d735', true, 'Sweet Cravings'],
    ['Iced Latte', 'Chilled espresso with smooth milk', 150, 'Coffee', 'photo-1461023058943-07fcbe16d735', true, 'Sweet Cravings'],
    ['Cappuccino', 'Espresso topped with steamed milk foam', 140, 'Coffee', 'photo-1495474472287-4d71bcdd2085', true, 'Sweet Cravings'],
    ['Garden Salad Bowl', 'Fresh greens, vegetables and house dressing', 210, 'Healthy Food', 'photo-1540420773420-3366772f4999', true, 'Healthy Bowl'],
  ];

  for (let i = 0; i < menuSeed.length; i++) {
    const [name, description, price, category, photo, isVeg, restaurantName] = menuSeed[i];
    const restaurant = restaurantDocs.find((entry) => entry.name === restaurantName);
    if (!restaurant) throw new Error(`Seed restaurant not found: ${restaurantName}`);

    const existingItem = await MenuItem.findOne({ name, category, imageUrl: image(photo) });
    if (existingItem) {
      existingItem.restaurant = restaurant._id;
      await existingItem.save();
    } else {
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

  console.log(`Seed completed: 5 demo users, ${restaurantDocs.length} restaurants and ${menuSeed.length} menu items.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

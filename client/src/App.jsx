import React, { useEffect, useMemo, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import RestaurantOwner from './pages/RestaurantOwner';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import RoleDashboard from './pages/RoleDashboard';
import API from './services/api';
import { useCart } from './context/CartContext';

const fallbackImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85';

const categories = [
  ['North Indian', 'photo-1546833999-b9f581a1996d'],
  ['South Indian', 'photo-1630383249896-424e482df921'],
  ['Biryani', 'photo-1563379926898-05f4575a45d8'],
  ['Pizza', 'photo-1574071318508-1cdbab80d002'],
  ['Burger', 'photo-1550547660-d9450f859349'],
  ['Chinese', 'photo-1563245372-f21724e3856d'],
  ['Noodles', 'photo-1569718212165-3a8278d5f624'],
  ['Momos', 'photo-1496116218417-1a781b1c416c'],
  ['Desserts', 'photo-1551024506-0bccd828d307'],
  ['Cakes', 'photo-1578985545062-69928b1d9587'],
  ['Beverages', 'photo-1461023058943-07fcbe16d735'],
  ['Thali', 'photo-1547592180-85f173990554'],
  ['Snacks', 'photo-1601050690597-df0568f70950'],
  ['Healthy Food', 'photo-1540420773420-3366772f4999'],
];

function Navbar() {
  const userInfo = localStorage.getItem('userInfo');
  let user = null;
  try { user = userInfo ? JSON.parse(userInfo) : null; } catch { localStorage.removeItem('userInfo'); }
  const { count } = useCart();
  const logout = () => {
    localStorage.removeItem('userInfo');
    window.location.href = '/';
  };

  return (
    <header className="navbar">
      <Link className="brand" to="/"><span className="brand-mark">F</span><span>Foodie</span></Link>
      <button className="location-button" onClick={() => navigator.geolocation?.getCurrentPosition(() => window.location.reload())}>
        <span>Current location</span><strong>Deliver near me</strong>
      </button>
      <nav className="navbar-actions">
        {user ? (
          <>
            <Link to={user.role === 'RestaurantOwner' ? '/owner' : user.role === 'DeliveryPartner' ? '/delivery' : user.role === 'Admin' ? '/admin' : '/orders'} className="profile-button">
              {user.name?.split(' ')[0] || 'Profile'}
            </Link>
            <button type="button" className="profile-button" onClick={logout}>Logout</button>
          </>
        ) : <Link className="profile-button" to="/login">Login</Link>}
        <Link className="cart-button" to="/cart" aria-label="Cart"><span>Cart</span><b>{count}</b></Link>
      </nav>
    </header>
  );
}

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState('');
  const { addItem, items, updateQuantity } = useCart();

  useEffect(() => {
    Promise.all([
      API.get('/restaurants'),
      API.get('/restaurants/menu/all'),
    ]).then(([restaurantResponse, menuResponse]) => {
      setRestaurants(restaurantResponse.data);
      setMenuItems(menuResponse.data);
    }).catch(() => {
      setLocationStatus('Could not load live menu data');
    }).finally(() => setLoading(false));
  }, []);

  const filteredMenu = useMemo(() => menuItems.filter((item) => {
    const matchesCategory = category === 'All' || item.category?.toLowerCase().includes(category.toLowerCase()) ||
      item.restaurant?.cuisine?.some((cuisine) => cuisine.toLowerCase().includes(category.toLowerCase()));
    const text = `${item.name} ${item.description} ${item.restaurant?.name}`.toLowerCase();
    return matchesCategory && text.includes(search.toLowerCase());
  }), [menuItems, category, search]);

  const quantityFor = (id) => items.find((item) => item._id === id)?.quantity || 0;

  return (
    <main>
      <Navbar />
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker">FAST DELIVERY NEAR YOU</span>
          <h1>Cravings, meet <span>your next favorite meal.</span></h1>
          <p>Discover top-rated restaurants and dishes delivered fresh to your door.</p>
          <label className="search-box">
            <span>⌕</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for restaurants or dishes" />
          </label>
          {locationStatus && <p className="location-status">{locationStatus}</p>}
        </div>
        <div className="hero-image">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=90" alt="Food spread" />
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span>EXPLORE</span><h2>What's on your mind?</h2></div></div>
        <div className="category-row">
          <button className={category === 'All' ? 'category-card active' : 'category-card'} onClick={() => setCategory('All')}>
            <img src={fallbackImage} alt="All dishes" /><span>All</span>
          </button>
          {categories.map(([name, photo]) => (
            <button className={category === name ? 'category-card active' : 'category-card'} key={name} onClick={() => setCategory(name)}>
              <img src={`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=300&q=85`} alt={name} />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="content-section offers">
        <div className="offer-card orange"><span>LIMITED OFFER</span><h2>Flat 40% OFF</h2><p>On your favourite meals</p></div>
        <div className="offer-card dark"><span>FREE DELIVERY</span><h2>Above Rs. 499</h2><p>Delivered fresh and fast</p></div>
        <div className="offer-card green"><span>NEW USER</span><h2>Extra 20% OFF</h2><p>Use WELCOME20</p></div>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span>TOP PICKS</span><h2>Popular restaurants near you</h2></div></div>
        {loading ? <div className="page-loader">Loading restaurants...</div> : (
          <div className="restaurant-grid">
            {restaurants.slice(0, 10).map((restaurant) => (
              <article className="restaurant-card" key={restaurant._id}>
                <div className="restaurant-image">
                  <img src={restaurant.imageUrl || fallbackImage} alt={restaurant.name} onError={(e) => { e.currentTarget.src = fallbackImage; }} />
                  {restaurant.offer && <span className="offer-badge">{restaurant.offer}</span>}
                </div>
                <div className="restaurant-details">
                  <h3>{restaurant.name}</h3>
                  <div className="rating-line"><span>★ {restaurant.rating || '4.3'}</span><b>{restaurant.deliveryTime || '30-40 min'}</b></div>
                  <p>{restaurant.cuisine?.join(', ')}</p>
                  <p className="muted">{restaurant.address} · {restaurant.priceRange || 'Rs. 250 for two'}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span>{category === 'All' ? 'BESTSELLERS' : category.toUpperCase()}</span><h2>{category === 'All' ? 'Recommended for you' : `${category} dishes`}</h2></div></div>
        {filteredMenu.length ? (
          <div className="menu-grid">
            {filteredMenu.map((item) => {
              const quantity = quantityFor(item._id);
              return (
                <article className="food-card" key={item._id}>
                  <div className="food-image">
                    <img src={item.imageUrl || fallbackImage} alt={item.name} onError={(e) => { e.currentTarget.src = fallbackImage; }} />
                    <span className={item.isVeg === false ? 'nonveg-indicator' : 'veg-indicator'} />
                    {item.rating && <span className="food-rating">★ {item.rating}</span>}
                  </div>
                  <div className="food-details">
                    <h3>{item.name}</h3>
                    <p>{item.description || 'Freshly prepared and delivered hot.'}</p>
                    <div className="food-bottom"><strong>Rs. {item.price}</strong>
                      {quantity ? (
                        <div className="card-quantity"><button onClick={() => updateQuantity(item._id, quantity - 1)}>−</button><span>{quantity}</span><button onClick={() => updateQuantity(item._id, quantity + 1)}>+</button></div>
                      ) : <button className="add-button" onClick={() => addItem({ ...item, restaurant: item.restaurant?._id || item.restaurant })}>ADD</button>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <div className="empty-state"><h3>No dishes found</h3><p>Try another search or category.</p></div>}
      </section>
      <Footer />
    </main>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div><div className="brand footer-brand"><span className="brand-mark">F</span><span>Foodie</span></div><p>Delicious food, delivered to your doorstep.</p></div>
      <div><h4>Company</h4><a href="#about">About</a><a href="#careers">Careers</a><a href="#contact">Contact</a></div>
      <div><h4>For restaurants</h4><Link to="/register">Partner with us</Link><Link to="/owner">Owner dashboard</Link></div>
      <div><h4>Support</h4><a href="#help">Help center</a><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div>
    </footer>
  );
}

function ProtectedRoute({ roles, children }) {
  const userInfo = localStorage.getItem('userInfo');
  let user = null;
  try { user = userInfo ? JSON.parse(userInfo) : null; } catch {}
  if (!user?.token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/cart" element={<><Navbar /><Cart /></>} />
        <Route path="/checkout" element={<ProtectedRoute roles={['Customer']}><Navbar /><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute roles={['Customer']}><Navbar /><Orders /></ProtectedRoute>} />
        <Route path="/owner" element={<ProtectedRoute roles={['RestaurantOwner']}><Navbar /><RestaurantOwner /></ProtectedRoute>} />
        <Route path="/delivery" element={<ProtectedRoute roles={['DeliveryPartner']}><Navbar /><RoleDashboard role="DeliveryPartner" /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['Admin']}><Navbar /><RoleDashboard role="Admin" /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

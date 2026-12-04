import React, { useEffect, useMemo, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate, useParams } from 'react-router-dom';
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
  ['Coffee', 'photo-1461023058943-07fcbe16d735'],
  ['Beverages', 'photo-1461023058943-07fcbe16d735'],
  ['Idli', 'photo-1589301760014-d929f3979dbc'],
  ['Thali', 'photo-1547592180-85f173990554'],
  ['Snacks', 'photo-1601050690597-df0568f70950'],
  ['Healthy Food', 'photo-1540420773420-3366772f4999'],
];

const categoryKeywords = {
  Chinese: ['manchurian', 'spring roll', 'fried rice'],
  Noodles: ['noodle'],
  Momos: ['momo', 'dumpling'],
  Desserts: ['cake', 'ice cream', 'gulab jamun', 'brownie'],
  Cakes: ['cake'],
  Coffee: ['coffee', 'cappuccino', 'latte', 'espresso'],
  Idli: ['idli'],
  Beverages: ['coffee', 'tea', 'juice', 'milkshake', 'drink'],
  Snacks: ['pav bhaji', 'vada pav', 'samosa', 'chaat'],
  'Healthy Food': ['salad', 'healthy', 'bowl'],
};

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

function FoodGrid({ items }) {
  const { addItem, items: cartItems, updateQuantity } = useCart();

  return (
    <div className="menu-grid">
      {items.map((item) => {
        const quantity = cartItems.find((cartItem) => cartItem._id === item._id)?.quantity || 0;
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
                  <div className="card-quantity">
                    <button onClick={() => updateQuantity(item._id, quantity - 1)} aria-label={`Remove one ${item.name}`}>−</button>
                    <span>{quantity}</span>
                    <button onClick={() => updateQuantity(item._id, quantity + 1)} aria-label={`Add one ${item.name}`}>+</button>
                  </div>
                ) : <button className="add-button" onClick={() => addItem({ ...item, restaurant: item.restaurant?._id || item.restaurant })}>ADD</button>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/restaurants')
      .then(({ data }) => setRestaurants(data))
      .catch(() => setLocationStatus('Could not load restaurants. Please try again later.'))
      .finally(() => setLoading(false));
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/menu/All${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`);
  };

  return (
    <main>
      <Navbar />
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker">FAST DELIVERY NEAR YOU</span>
          <h1>Cravings, meet <span>your next favorite meal.</span></h1>
          <p>Discover top-rated restaurants and dishes delivered fresh to your door.</p>
          <form className="search-box" onSubmit={submitSearch}>
            <span>⌕</span>
            <input aria-label="Search restaurants or dishes" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for restaurants or dishes" />
            <button type="submit" className="search-submit">Search</button>
          </form>
          {locationStatus && <p className="location-status">{locationStatus}</p>}
        </div>
        <div className="hero-image">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=90" alt="Food spread" />
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><div><span>EXPLORE</span><h2>What's on your mind?</h2></div></div>
        <div className="category-row">
          <Link className="category-card" to="/menu/All">
            <img src={fallbackImage} alt="All dishes" /><span>All</span>
          </Link>
          {categories.map(([name, photo]) => (
            <Link className="category-card" key={name} to={`/menu/${encodeURIComponent(name)}`}>
              <img src={`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=300&q=85`} alt={name} />
              <span>{name}</span>
            </Link>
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
              <Link
                className="restaurant-card"
                key={restaurant._id}
                to={`/restaurant/${restaurant._id}`}
                aria-label={`View ${restaurant.name} full menu`}
              >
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
                <span className="restaurant-menu-cta">View full menu <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}

function MenuBrowsePage() {
  const { category: routeCategory, restaurantId } = useParams();
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([API.get('/restaurants'), API.get('/restaurants/menu/all')])
      .then(([restaurantResponse, menuResponse]) => {
        setRestaurants(restaurantResponse.data);
        setMenuItems(menuResponse.data);
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Could not load menu details. Please try again later.');
      })
      .finally(() => setLoading(false));
  }, []);

  const category = routeCategory
    ? categories.find(([name]) => name.toLowerCase() === routeCategory.toLowerCase())?.[0] || routeCategory
    : 'All';
  const restaurant = restaurants.find((entry) => entry._id === restaurantId);

  const filteredMenu = useMemo(() => {
    const query = search.trim().toLowerCase();
    const terms = [category, ...(categoryKeywords[category] || [])].map((term) => term.toLowerCase());

    return menuItems.filter((item) => {
      const itemText = `${item.category || ''} ${item.name || ''} ${item.description || ''}`.toLowerCase();
      const matchesCategory = restaurantId || category === 'All' || terms.some((term) => itemText.includes(term));
      const itemRestaurantId = typeof item.restaurant === 'object' ? item.restaurant?._id : item.restaurant;
      const matchesRestaurant = !restaurantId || String(itemRestaurantId) === restaurantId;
      const searchableText = `${item.name || ''} ${item.description || ''} ${item.category || ''} ${item.restaurant?.name || ''}`.toLowerCase();
      return matchesCategory && matchesRestaurant && searchableText.includes(query);
    });
  }, [menuItems, category, restaurantId, search]);

  const title = restaurant ? restaurant.name : category === 'All' ? 'All dishes' : `${category} dishes`;

  return (
    <main>
      <Navbar />
      <section className="content-section all-menu-page">
        <div className="section-heading">
          <div>
            <span>{restaurant ? 'RESTAURANT MENU' : category === 'All' ? 'THE FULL MENU' : category.toUpperCase()}</span>
            <h2>{title}</h2>
          </div>
          <Link className="clear-menu-filters" to="/">Back to home</Link>
        </div>
        {restaurant && (
          <div className="restaurant-menu-meta">
            <img src={restaurant.imageUrl || fallbackImage} alt={restaurant.name} onError={(event) => { event.currentTarget.src = fallbackImage; }} />
            <div>
              <p>{restaurant.cuisine?.join(' · ')}</p>
              <div className="restaurant-menu-facts">
                <span>★ {restaurant.rating || '4.3'} rating</span>
                <span>{restaurant.deliveryTime || '30-40 min'}</span>
                <span>{restaurant.address}</span>
                {restaurant.offer && <span>{restaurant.offer}</span>}
              </div>
            </div>
          </div>
        )}
        <label className="search-box all-menu-search">
          <span aria-hidden="true">⌕</span>
          <input aria-label="Search this menu" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes in this menu" />
        </label>
        {loading ? <div className="page-loader">Loading menu...</div>
          : error ? <div className="error-box" role="alert">{error}</div>
            : restaurantId && !restaurant ? <div className="empty-state"><h3>Restaurant not found</h3><Link to="/">Browse restaurants</Link></div>
              : filteredMenu.length ? <FoodGrid items={filteredMenu} />
                : <div className="empty-state"><h3>No dishes found</h3><p>Try another search or browse another menu.</p></div>}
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
        <Route path="/menu" element={<Navigate to="/menu/All" replace />} />
        <Route path="/menu/:category" element={<MenuBrowsePage />} />
        <Route path="/restaurant/:restaurantId" element={<MenuBrowsePage />} />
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

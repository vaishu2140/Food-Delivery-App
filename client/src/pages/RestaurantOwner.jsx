import { useEffect, useState } from 'react';
import API from '../services/api';

export default function RestaurantOwner() {
  const [restaurant, setRestaurant] = useState(null);
  const [restaurantForm, setRestaurantForm] = useState({
    name: '', cuisine: '', address: '', longitude: '', latitude: '', imageUrl: ''
  });
  const [menuForm, setMenuForm] = useState({
    name: '', description: '', price: '', category: '', imageUrl: '', isVeg: true, isAvailable: true
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);

  useEffect(() => {
    API.get('/restaurants/mine')
      .then(({ data }) => {
        setRestaurant(data);
        if (data?._id) {
          API.get(`/restaurants/${data._id}/menu`).then(({ data: items }) => setMenuItems(items));
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load restaurant'));
    API.get('/orders').then(({ data }) => setOrders(data)).catch(() => setOrders([]));
    API.get('/restaurants/delivery-partners').then(({ data }) => setDeliveryPartners(data)).catch(() => setDeliveryPartners([]));
  }, []);

  const createRestaurant = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/restaurants', {
        name: restaurantForm.name,
        cuisine: restaurantForm.cuisine.split(',').map((item) => item.trim()).filter(Boolean),
        address: restaurantForm.address,
        coordinates: [Number(restaurantForm.longitude), Number(restaurantForm.latitude)],
        imageUrl: restaurantForm.imageUrl,
        rating: 4.5,
        deliveryTime: '30-40 min',
        priceRange: 'Rs. 300 for two'
      });
      setRestaurant(data);
      setMessage('Restaurant added successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add restaurant');
    }
  };

  const addMenuItem = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await API.post(`/restaurants/${restaurant._id}/menu`, {
        ...menuForm,
        price: Number(menuForm.price)
      });
      const { data: items } = await API.get(`/restaurants/${restaurant._id}/menu`);
      setMenuItems(items);
      setMenuForm({ name: '', description: '', price: '', category: '', imageUrl: '', isVeg: true, isAvailable: true });
      setMessage('Food item added successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add food item');
    }
  };

  const deleteMenuItem = async (itemId) => {
    try {
      await API.delete(`/restaurants/menu/${itemId}`);
      setMenuItems((current) => current.filter((item) => item._id !== itemId));
      setMessage('Food item deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete food item');
    }
  };

  const updateMenuItem = async (item) => {
    const name = window.prompt('Food name', item.name);
    if (!name) return;
    const description = window.prompt('Description', item.description || '');
    const price = window.prompt('Price', item.price);
    const category = window.prompt('Category', item.category);
    if (!price || Number(price) <= 0 || !category) return;
    const imageUrl = window.prompt('Food image URL', item.imageUrl || '');
    const vegAnswer = window.prompt('Vegetarian? Enter yes or no', item.isVeg === false ? 'no' : 'yes');
    try {
      const { data } = await API.put(`/restaurants/menu/${item._id}`, {
        name: name.trim(),
        description: description || '',
        price: Number(price),
        category: category.trim(),
        imageUrl: imageUrl || '',
        isVeg: String(vegAnswer).trim().toLowerCase() !== 'no',
      });
      setMenuItems((current) => current.map((menuItem) => menuItem._id === item._id ? data : menuItem));
      setMessage('Food item updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update price');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      const { data } = await API.put(`/restaurants/menu/${item._id}`, { isAvailable: !item.isAvailable });
      setMenuItems((current) => current.map((menuItem) => menuItem._id === item._id ? data : menuItem));
      setMessage(data.isAvailable ? 'Food item is available.' : 'Food item marked unavailable.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update availability');
    }
  };

  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, { orderStatus });
      setOrders((current) => current.map((order) => order._id === orderId ? { ...order, orderStatus } : order));
      setMessage('Order status updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update order');
    }
  };

  const assignDeliveryPartner = async (orderId, deliveryPartnerId) => {
    if (!deliveryPartnerId) return;
    try {
      await API.put(`/orders/${orderId}/status`, { deliveryPartnerId });
      setOrders((current) => current.map((order) => order._id === orderId ? { ...order, deliveryPartner: deliveryPartnerId } : order));
      setMessage('Delivery partner assigned.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not assign delivery partner');
    }
  };

  const editRestaurant = async () => {
    const name = window.prompt('Restaurant name', restaurant.name);
    if (!name) return;
    const address = window.prompt('Restaurant address', restaurant.address);
    if (!address) return;
    const imageUrl = window.prompt('Restaurant image URL', restaurant.imageUrl || '');
    try {
      const { data } = await API.put('/restaurants/mine', { name: name.trim(), address: address.trim(), imageUrl: imageUrl || '' });
      setRestaurant(data);
      setMessage('Restaurant details updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update restaurant');
    }
  };

  if (!restaurant) {
    return (
      <div className="owner-page" style={{ maxWidth: '500px', margin: '40px auto', padding: '20px' }}>
        <h2>Add Your Restaurant</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={createRestaurant} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input required placeholder="Restaurant name" value={restaurantForm.name} onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })} />
          <input required placeholder="Cuisine (Indian, Chinese)" value={restaurantForm.cuisine} onChange={(e) => setRestaurantForm({ ...restaurantForm, cuisine: e.target.value })} />
          <input required placeholder="Address" value={restaurantForm.address} onChange={(e) => setRestaurantForm({ ...restaurantForm, address: e.target.value })} />
          <input type="url" placeholder="Restaurant image URL" value={restaurantForm.imageUrl} onChange={(e) => setRestaurantForm({ ...restaurantForm, imageUrl: e.target.value })} />
          <input required type="number" step="any" placeholder="Longitude" value={restaurantForm.longitude} onChange={(e) => setRestaurantForm({ ...restaurantForm, longitude: e.target.value })} />
          <input required type="number" step="any" placeholder="Latitude" value={restaurantForm.latitude} onChange={(e) => setRestaurantForm({ ...restaurantForm, latitude: e.target.value })} />
          <button type="submit">Save Restaurant</button>
        </form>
      </div>
    );
  }

  return (
    <div className="owner-page" style={{ maxWidth: '600px', margin: '40px auto', padding: '20px' }}>
      <h2>{restaurant.name}</h2>
      <button type="button" onClick={editRestaurant}>Edit Restaurant</button>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3>Add Food Details</h3>
      <form onSubmit={addMenuItem} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input required placeholder="Food name" value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} />
        <input placeholder="Description" value={menuForm.description} onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })} />
        <input required type="number" min="1" placeholder="Price" value={menuForm.price} onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })} />
        <input required placeholder="Category" value={menuForm.category} onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })} />
        <input type="url" placeholder="Food image URL" value={menuForm.imageUrl} onChange={(e) => setMenuForm({ ...menuForm, imageUrl: e.target.value })} />
        <label><input type="checkbox" checked={menuForm.isVeg} onChange={(e) => setMenuForm({ ...menuForm, isVeg: e.target.checked })} /> Vegetarian</label>
        <label><input type="checkbox" checked={menuForm.isAvailable} onChange={(e) => setMenuForm({ ...menuForm, isAvailable: e.target.checked })} /> Available</label>
        <button type="submit">Add Food Item</button>
      </form>
      <h3 style={{ marginTop: '28px' }}>Manage Menu</h3>
      {menuItems.map((item) => (
        <div key={item._id} style={{ display: 'grid', gridTemplateColumns: '64px 1fr auto auto auto', gap: '10px', alignItems: 'center', borderBottom: '1px solid #eee', padding: '10px 0' }}>
          <img src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'} alt={item.name} style={{ width: '64px', height: '54px', objectFit: 'cover', borderRadius: '6px' }} />
          <div><strong>{item.name}</strong><div>Rs. {item.price}</div></div>
          <button type="button" onClick={() => updateMenuItem(item)}>Edit item</button>
          <button type="button" onClick={() => toggleAvailability(item)}>{item.isAvailable === false ? 'Mark available' : 'Mark unavailable'}</button>
          <button type="button" onClick={() => deleteMenuItem(item._id)}>Delete</button>
        </div>
      ))}
      <h3 style={{ marginTop: '28px' }}>Incoming Orders</h3>
      {orders.length === 0 ? <p>No incoming orders.</p> : orders.map((order) => (
        <div key={order._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', padding: '10px 0' }}>
          <div><strong>#{order._id.slice(-8).toUpperCase()}</strong><div>Rs. {order.totalAmount}</div></div>
          <select value={order.deliveryPartner || ''} onChange={(event) => assignDeliveryPartner(order._id, event.target.value)} disabled={['Delivered', 'Cancelled'].includes(order.orderStatus)}>
            <option value="">Assign partner</option>
            {deliveryPartners.map((partner) => <option key={partner._id} value={partner._id}>{partner.name}</option>)}
          </select>
          <select value={order.orderStatus} onChange={(event) => updateOrderStatus(order._id, event.target.value)} disabled={['Delivered', 'Cancelled'].includes(order.orderStatus)}>
            <option value={order.orderStatus}>{order.orderStatus}</option>
            {order.orderStatus === 'Placed' && <><option value="Confirmed">Confirmed</option><option value="Cancelled">Cancelled</option></>}
            {order.orderStatus === 'Confirmed' && <><option value="Preparing">Preparing</option><option value="Cancelled">Cancelled</option></>}
            {order.orderStatus === 'Preparing' && <option value="Cancelled">Cancelled</option>}
          </select>
        </div>
      ))}
    </div>
  );
}

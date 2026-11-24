import { useEffect, useState } from 'react';
import API from '../services/api';

export default function RoleDashboard({ role }) {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menu, setMenu] = useState([]);
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    API.get('/orders').then(({ data }) => setOrders(data)).catch(() => setOrders([]));
    if (role === 'Admin') {
      API.get('/admin/users').then(({ data }) => setUsers(data)).catch(() => {});
      API.get('/restaurants').then(({ data }) => setRestaurants(data)).catch(() => {});
      API.get('/admin/orders').then(({ data }) => setOrders(data)).catch(() => setOrders([]));
      API.get('/admin/stats').then(({ data }) => setStats(data)).catch(() => setStats(null));
    }
  }, [role]);

  const updateStatus = async (orderId, orderStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, { orderStatus });
      setOrders((current) => current.map((order) => order._id === orderId ? { ...order, orderStatus } : order));
      setMessage('Order status updated');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not update status');
    }
  };

  const updateUserStatus = async (user) => {
    try {
      await API.put(`/admin/users/${user._id}/status`, { isActive: user.isActive === false });
      setUsers((current) => current.map((entry) => entry._id === user._id ? { ...entry, isActive: user.isActive === false } : entry));
      setMessage('User status updated');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not update user');
    }
  };

  if (role === 'Admin') {
    return (
      <div className="dashboard">
        <h1>Admin Dashboard</h1>
        <div className="stats-grid">
          <div><span>Users</span><strong>{stats?.users ?? users.length}</strong></div>
          <div><span>Restaurants</span><strong>{stats?.restaurants ?? restaurants.length}</strong></div>
          <div><span>Orders</span><strong>{stats?.orders ?? orders.length}</strong></div>
          <div><span>Delivered</span><strong>{stats?.deliveredOrders ?? 0}</strong></div>
          <div><span>Cancelled</span><strong>{stats?.cancelledOrders ?? 0}</strong></div>
          <div><span>Revenue</span><strong>Rs. {stats?.revenue ?? 0}</strong></div>
        </div>
        {message && <p className="success-text">{message}</p>}
        <h2>Users</h2>
        {users.map((user) => (
          <div className="dashboard-row" key={user._id}>
            <div><strong>{user.name}</strong><p>{user.email}</p></div>
            <span>{user.role}</span>
            <button type="button" onClick={() => updateUserStatus(user)}>{user.isActive === false ? 'Activate' : 'Deactivate'}</button>
          </div>
        ))}
        <h2>Recent Orders</h2>
        {orders.map((order) => <div className="dashboard-row" key={order._id}><span>#{order._id.slice(-8)}</span><strong>Rs. {order.totalAmount}</strong><span>{order.orderStatus}</span></div>)}
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>{role === 'RestaurantOwner' ? 'Restaurant Dashboard' : 'Delivery Dashboard'}</h1>
      {message && <p className="success-text">{message}</p>}
      {orders.length === 0 && <div className="empty-state"><p>No assigned orders yet.</p></div>}
      {orders.map((order) => (
        <div className="dashboard-row" key={order._id}>
          <div><strong>#{order._id.slice(-8).toUpperCase()}</strong><p>{order.deliveryAddress}</p></div>
          <strong>Rs. {order.totalAmount}</strong>
          <select value={order.orderStatus} onChange={(event) => updateStatus(order._id, event.target.value)}>
            {(role === 'RestaurantOwner'
              ? ['Placed', 'Confirmed', 'Preparing', 'Cancelled']
              : ['Preparing', 'Out for Delivery', 'Delivered', 'Cancelled']
            ).map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

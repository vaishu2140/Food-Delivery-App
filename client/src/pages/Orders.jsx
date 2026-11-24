import { useEffect, useState } from 'react';
import API from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/orders').then(({ data }) => setOrders(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader">Loading orders...</div>;
  if (!orders.length) return <div className="empty-state"><h1>No orders yet</h1><p>Your orders will appear here.</p></div>;

  return (
    <div className="orders-page">
      <h1>My Orders</h1>
      {orders.map((order) => (
        <article className="order-card" key={order._id}>
          <div><span className="order-id">#{order._id.slice(-8).toUpperCase()}</span><h3>{order.restaurant?.name || 'Restaurant'}</h3></div>
          <div className="order-status">{order.orderStatus}</div>
          <strong>Rs. {order.totalAmount}</strong>
          <p>{order.deliveryAddress}</p>
          <div>{order.items?.map((item) => <span className="order-item" key={item._id}>{item.menuItem?.name || 'Item'} x {item.quantity}</span>)}</div>
        </article>
      ))}
    </div>
  );
}

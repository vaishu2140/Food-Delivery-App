import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [payment, setPayment] = useState('COD');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
  const delivery = subtotal >= 500 ? 0 : 40;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + delivery + tax;

  return (
    <div className="checkout-page">
      <div className="checkout-form">
        <h1>Checkout</h1>
        {error && <div className="error-box">{error}</div>}
        <form onSubmit={async (event) => {
          event.preventDefault();
          setError('');
          if (!address.trim()) return setError('Delivery address is required');
          if (address.trim().length < 10) return setError('Please enter a complete delivery address');
          if (!phone.trim()) return setError('Contact number is required');
          if (!/^[+]?[0-9 ()-]{7,20}$/.test(phone.trim())) return setError('Please enter a valid phone number');
          if (!items.length) return setError('Your cart is empty');
          if (items.some((item) => !item.restaurant && !item.restaurantId)) return setError('Cart item is missing restaurant information');
          const restaurantIds = new Set(items.map((item) => String(item.restaurant || item.restaurantId)));
          if (restaurantIds.size !== 1) return setError('Please order items from one restaurant at a time');
          setLoading(true);
          try {
            const restaurantId = items[0].restaurant || items[0].restaurantId;
            const { data } = await API.post('/orders', {
              restaurantId,
              items: items.map((item) => ({ menuItem: item._id, quantity: item.quantity })),
              deliveryAddress: `${address}; Phone: ${phone}`,
              paymentMethod: payment,
              idempotencyKey,
            });
            clearCart();
            navigate(`/orders?placed=${data._id}`);
          } catch (err) {
            setError(err.response?.data?.message || 'Could not place order');
          } finally {
            setLoading(false);
          }
        }}>
          <label>Delivery address<textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, area, city" required /></label>
          <label>Contact number<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number" required /></label>
          <h3>Payment method</h3>
          <label className="payment-option"><input type="radio" checked={payment === 'COD'} onChange={() => setPayment('COD')} /> Cash on Delivery</label>
          <label className="payment-option"><input type="radio" checked={payment === 'ONLINE'} onChange={() => setPayment('ONLINE')} /> Mock Online Payment</label>
          <button className="place-order" disabled={loading || !items.length}>{loading ? 'Placing order...' : `Place Order - Rs. ${total}`}</button>
        </form>
      </div>
      <aside className="cart-summary">
        <h2>Order summary</h2>
        {items.map((item) => <div className="summary-row" key={item._id}><span>{item.name} x {item.quantity}</span><strong>Rs. {item.price * item.quantity}</strong></div>)}
        <div className="summary-row"><span>Subtotal</span><span>Rs. {subtotal}</span></div>
        <div className="summary-row"><span>Delivery</span><span>{delivery ? `Rs. ${delivery}` : 'FREE'}</span></div>
        <div className="summary-row"><span>Taxes</span><span>Rs. {tax}</span></div>
        <div className="summary-total"><span>Total</span><strong>Rs. {total}</strong></div>
      </aside>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const delivery = subtotal >= 500 ? 0 : 40;
  const tax = Math.round(subtotal * 0.05);

  if (!items.length) {
    return <div className="empty-cart"><h1>Your cart is empty</h1><p>Add delicious food from nearby restaurants.</p><Link className="primary-link" to="/">Explore restaurants</Link></div>;
  }

  return (
    <div className="cart-page">
      <section className="cart-items">
        <h1>Your Cart</h1>
        {items.map((item) => (
          <div className="cart-item" key={item._id}>
            <img src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'} alt={item.name} />
            <div className="cart-item-info"><h3>{item.name}</h3><p>Rs. {item.price}</p></div>
            <div className="quantity-controls">
              <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
            </div>
            <button className="remove-button" onClick={() => removeItem(item._id)}>Remove</button>
          </div>
        ))}
      </section>
      <aside className="cart-summary">
        <h2>Bill details</h2>
        <div className="summary-row"><span>Item total</span><span>Rs. {subtotal}</span></div>
        <div className="summary-row"><span>Delivery fee</span><span>{delivery ? `Rs. ${delivery}` : 'FREE'}</span></div>
        <div className="summary-row"><span>Taxes & charges</span><span>Rs. {tax}</span></div>
        <div className="summary-total"><span>To pay</span><strong>Rs. {subtotal + delivery + tax}</strong></div>
        <Link className="checkout-button" to="/checkout">Proceed to checkout</Link>
      </aside>
    </div>
  );
}

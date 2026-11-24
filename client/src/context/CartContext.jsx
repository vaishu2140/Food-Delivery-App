import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('foodCart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('foodCart', JSON.stringify(items));
  }, [items]);

  const addItem = (item) => {
    const restaurantId = String(item.restaurant || item.restaurantId || '');
    setItems((current) => {
      if (current.length && restaurantId) {
        const existingRestaurant = String(current[0].restaurant || current[0].restaurantId || '');
        if (existingRestaurant && existingRestaurant !== restaurantId) {
          return current;
        }
      }
      const existing = current.find((cartItem) => cartItem._id === item._id);
      if (existing) {
        return current.map((cartItem) =>
          cartItem._id === item._id ? { ...cartItem, quantity: Math.min(cartItem.quantity + 1, 20) } : cartItem
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) {
      setItems((current) => current.filter((item) => item._id !== id));
    } else {
      setItems((current) => current.map((item) => item._id === id ? { ...item, quantity: Math.min(quantity, 20) } : item));
    }
  };

  const removeItem = (id) => setItems((current) => current.filter((item) => item._id !== id));
  const clearCart = () => setItems([]);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

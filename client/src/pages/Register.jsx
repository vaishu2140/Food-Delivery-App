import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'Customer', phone: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/register', formData);
      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Register Account</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input type="text" name="name" placeholder="Full Name" onChange={handleChange} required style={{ padding: '10px' }} />
        <input type="email" name="email" placeholder="Email Address" onChange={handleChange} required style={{ padding: '10px' }} />
        <input type="password" name="password" placeholder="Password" onChange={handleChange} required style={{ padding: '10px' }} />
        <input type="text" name="phone" placeholder="Phone Number" onChange={handleChange} style={{ padding: '10px' }} />
        <select name="role" onChange={handleChange} style={{ padding: '10px' }}>
          <option value="Customer">Customer</option>
          <option value="RestaurantOwner">Restaurant Owner</option>
          <option value="DeliveryPartner">Delivery Partner</option>
        </select>
        <button type="submit" style={{ padding: '10px', background: '#ff4757', color: 'white', border: 'none', cursor: 'pointer' }}>
          Register
        </button>
      </form>
      <p style={{ marginTop: '15px' }}>Already have an account? <Link to="/login">Login here</Link></p>
    </div>
  );
}
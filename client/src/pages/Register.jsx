import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '', role: 'Customer', phone: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setFormData({
      name: '', email: '', password: '', confirmPassword: '', role: 'Customer', phone: ''
    });
  }, []);

  const handleChange = (e) => {
    setFormData((current) => ({ ...current, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!/(?=.*[A-Za-z])(?=.*\d).{6,}/.test(formData.password)) {
      setError('Password must be at least 6 characters and include a letter and number');
      return;
    }
    try {
      const { data } = await API.post('/auth/register', formData);
      localStorage.setItem('userInfo', JSON.stringify(data));
      setFormData({
        name: '', email: '', password: '', confirmPassword: '', role: 'Customer', phone: ''
      });
      setError('');
      setSuccess('Registration successful. You can register another account.');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Register Account</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}
      <form autoComplete="off" onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input type="text" name="name" autoComplete="off" placeholder="Full Name" value={formData.name} onChange={handleChange} required style={{ padding: '10px' }} />
        <input type="email" name="email" autoComplete="off" placeholder="Email Address" value={formData.email} onChange={handleChange} required style={{ padding: '10px' }} />
        <input type={showPassword ? 'text' : 'password'} name="password" autoComplete="new-password" placeholder="Password" value={formData.password} onChange={handleChange} required style={{ padding: '10px' }} />
        <input type={showPassword ? 'text' : 'password'} name="confirmPassword" autoComplete="new-password" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} required style={{ padding: '10px' }} />
        <button type="button" onClick={() => setShowPassword((current) => !current)} style={{ padding: '6px' }}>
          {showPassword ? 'Hide passwords' : 'Show passwords'}
        </button>
        <input type="text" name="phone" autoComplete="off" placeholder="Phone Number" value={formData.phone} onChange={handleChange} style={{ padding: '10px' }} />
        <select name="role" value={formData.role} onChange={handleChange} style={{ padding: '10px' }}>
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
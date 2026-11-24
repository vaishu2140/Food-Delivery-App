import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setEmail('');
    setPassword('');
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('userInfo', JSON.stringify(data));
      setEmail('');
      setPassword('');
      if (data.role === 'RestaurantOwner') navigate('/owner');
      else if (data.role === 'DeliveryPartner') navigate('/delivery');
      else if (data.role === 'Admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Login to FoodDelivery</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form autoComplete="off" onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input 
          type="email" name="login-email" autoComplete="off" placeholder="Email Address" value={email}
          onChange={(e) => setEmail(e.target.value)} required 
          style={{ padding: '10px' }}
        />
        <input 
          type={showPassword ? 'text' : 'password'} name="login-password" autoComplete="new-password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required 
          style={{ padding: '10px' }}
        />
        <button type="button" onClick={() => setShowPassword((current) => !current)} style={{ padding: '6px' }}>
          {showPassword ? 'Hide password' : 'Show password'}
        </button>
        <button type="submit" style={{ padding: '10px', background: '#ff4757', color: 'white', border: 'none', cursor: 'pointer' }}>
          Login
        </button>
      </form>
      <p style={{ marginTop: '15px' }}>Don't have an account? <Link to="/register">Register here</Link></p>
      <p><Link to="/forgot-password">Forgot password?</Link></p>
    </div>
  );
}
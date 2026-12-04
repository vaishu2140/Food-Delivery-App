import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setEmail('');
    setPassword('');
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="Featured food">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=90"
          alt="A colorful spread of freshly prepared meals"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=85';
          }}
        />
        <div className="login-showcase-content">
          <span className="login-showcase-badge">GOOD FOOD, GOOD MOOD</span>
          <h1>Your next favorite meal is just a few clicks away.</h1>
          <p>Find local favorites and get something delicious delivered to your door.</p>
          <Link className="login-explore-link" to="/">Explore the menu <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="auth-page login-card">
        <span className="login-kicker">WELCOME BACK</span>
        <h2>Login to FoodDelivery</h2>
        <p className="login-intro">Sign in to pick up where your cravings left off.</p>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <form autoComplete="off" onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input
            type="email" name="login-email" autoComplete="off" placeholder="Email Address" value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }} required
            style={{ padding: '10px' }}
          />
          <PasswordInput
            name="login-password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
            required
          />
          <button className="auth-submit" type="submit" disabled={loading} aria-busy={loading} style={{ padding: '10px', background: '#fc8019', color: 'white', border: 'none', cursor: 'pointer' }}>
            {loading && <span className="auth-spinner" aria-hidden="true" />}
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <p className="login-register">Don't have an account? <Link to="/register">Register here</Link></p>
        <p className="login-forgot"><Link to="/forgot-password">Forgot password?</Link></p>
      </section>
    </main>
  );
}
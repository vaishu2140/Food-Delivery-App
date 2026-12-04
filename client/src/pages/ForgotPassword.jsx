import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import PasswordInput from '../components/PasswordInput';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const sendCode = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/auth/forgot-password', { email, phone });
      setMessage(data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send reset code');
    }
  };

  return (
    <div className="auth-page" style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Reset Password</h2>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {step === 1 ? (
        <form onSubmit={sendCode} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Registered email address" required style={{ padding: '10px' }} />
          <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Registered mobile number" required style={{ padding: '10px' }} />
          <button type="submit" style={{ padding: '10px' }}>Send reset code</button>
        </form>
      ) : (
        <ResetForm email={email} phone={phone} code={code} password={password} setCode={setCode} setPassword={setPassword} setMessage={setMessage} setError={setError} />
      )}
      <p><Link to="/login">Back to login</Link></p>
    </div>
  );
}

function ResetForm({ email, phone, code, password, setCode, setPassword, setMessage, setError }) {
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/auth/reset-password', { email, phone, code, password });
      setMessage(data.message);
      setPassword('');
      setCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset password');
    }
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="6-digit reset code" required style={{ padding: '10px' }} />
      <PasswordInput value={password} onChange={(event) => setPassword(event.target.value)} placeholder="New password" required />
      <button type="submit" style={{ padding: '10px' }}>Reset password</button>
    </form>
  );
}

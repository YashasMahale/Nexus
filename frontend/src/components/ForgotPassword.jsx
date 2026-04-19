import React, { useState } from 'react';
import { api } from '../api';
import { useAppContext } from '../context/AppContext';

export default function ForgotPassword({ setView }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { showToast } = useAppContext();

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.forgotPassword({ email });
      showToast(res.message || 'Password reset email sent!');
      setView('login');
    } catch (e) {
      showToast(e.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ maxWidth: '400px', margin: 'auto', marginTop: '10vh' }}>
        <h2>Reset Access Codes</h2>
        <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <input 
            type="email" 
            placeholder="Account Email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            className="input" 
            required 
          />
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Transmitting...' : 'Request New Password'}
          </button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-sec)' }}>
          <span style={{ cursor: 'pointer', color: 'var(--gold)' }} onClick={() => setView('login')}>Return to Login</span>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { api } from '../api';
import { useAppContext } from '../context/AppContext';

export default function Login({ setView }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { showToast, loadData } = useAppContext();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.login({ email, password });
      if (res.access_token) {
        localStorage.setItem('nexus_token', res.access_token);
        await loadData();
        showToast('Logged in successfully');
      }
    } catch (e) {
      showToast(e.message || 'Login failed');
    }
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ maxWidth: '400px', margin: 'auto', marginTop: '10vh' }}>
        <h2>Login to NEXUS OS</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <input 
            type="email" 
            placeholder="Email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            className="input" 
            required 
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="input" 
            required 
          />
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Initiate Session</button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-sec)' }}>
          <span style={{ cursor: 'pointer', marginRight: '1rem', color: 'var(--gold)' }} onClick={() => setView('forgot_password')}>Forgot Password?</span>
          <span style={{ cursor: 'pointer', color: 'var(--gold)' }} onClick={() => setView('register')}>Create Account</span>
        </div>
      </div>
    </div>
  );
}

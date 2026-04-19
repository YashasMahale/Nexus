import React, { useState } from 'react';
import { api } from '../api';
import { useAppContext } from '../context/AppContext';

export default function Register({ setView }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { showToast } = useAppContext();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.register({ name, email, password });
      showToast('Account created! Please log in.');
      setView('login');
    } catch (e) {
      showToast(e.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ maxWidth: '400px', margin: 'auto', marginTop: '10vh' }}>
        <h2>Initialize Profile</h2>
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <input 
            type="text" 
            placeholder="Name/Codename" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            className="input" 
            required 
            minLength={2}
          />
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
            placeholder="Password (min 6 chars)" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="input" 
            required 
            minLength={6}
          />
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Create Profile</button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-sec)' }}>
          <span style={{ cursor: 'pointer', color: 'var(--gold)' }} onClick={() => setView('login')}>Already in the system? Login</span>
        </div>
      </div>
    </div>
  );
}

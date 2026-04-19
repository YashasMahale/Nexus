import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Goals from './components/Goals';
import Habits from './components/Habits';
import FocusTimer from './components/FocusTimer';
import Finance from './components/Finance';
import Journal from './components/Journal';
import Settings from './components/Settings';
import AIAssistant from './components/AIAssistant';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import { useAppContext } from './context/AppContext';

export default function App() {
  const [activeTab, setActiveTab] = useState('dash');
  const [authView, setAuthView] = useState(''); // login | register | forgot_password
  const { state, toast } = useAppContext();

  if (state.loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', width: '100%', fontSize: '24px', fontWeight: 300, color: 'var(--gold)' }}>Initializing NEXUS...</div>;
  }

  return (
    <>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} setAuthView={setAuthView} />
      
      <main className="main">
        {activeTab === 'dash' && <Dashboard setActiveTab={setActiveTab} />}
        {activeTab === 'ai' && <AIAssistant />}
        {activeTab === 'tasks' && <Tasks />}
        {activeTab === 'goals' && <Goals />}
        {activeTab === 'habits' && <Habits />}
        {activeTab === 'focus' && <FocusTimer />}
        {activeTab === 'finance' && <Finance />}
        {activeTab === 'journal' && <Journal />}
        {activeTab === 'settings' && <Settings />}
      </main>

      {/* Auth Overlay */}
      {authView && !state.isAuthenticated && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'rgba(7, 11, 20, 0.85)', backdropFilter: 'blur(8px)' }}>
          <div style={{ position: 'relative' }}>
             <button onClick={() => setAuthView('')} style={{ position: 'absolute', top: -10, right: -10, color: 'var(--text2)', background: 'transparent', border: 'none', fontSize: 24, cursor: 'pointer', zIndex: 110 }}>&times;</button>
             {authView === 'login' && <Login setView={setAuthView} />}
             {authView === 'register' && <Register setView={setAuthView} />}
             {authView === 'forgot_password' && <ForgotPassword setView={setAuthView} />}
          </div>
        </div>
      )}

      <div className={`toast ${toast.show ? 'show' : ''}`} id="toast">
        <span style={{ color: 'var(--gold)' }}>{toast.icon}</span> {toast.msg}
      </div>
    </>
  );
}

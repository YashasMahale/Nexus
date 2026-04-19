import React from 'react';
import { Home, Sparkles, CheckSquare, Target, Square, Clock, Diamond, Edit3, Settings, LogOut, Cloud } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Sidebar({ activeTab, setActiveTab, setAuthView }) {
  const { logout, state } = useAppContext();
  
  const tabs = [
    { id: 'dash', icon: <Home size={17} />, label: 'Dashboard' },
    { id: 'ai', icon: <Sparkles size={17} />, label: 'AI Assistant' },
    { id: 'tasks', icon: <CheckSquare size={17} />, label: 'Tasks' },
    { id: 'goals', icon: <Target size={17} />, label: 'Goals' },
    { id: 'habits', icon: <Square size={17} />, label: 'Habits' },
    { id: 'focus', icon: <Clock size={17} />, label: 'Focus Timer' },
    { id: 'finance', icon: <Diamond size={17} />, label: 'Finance' },
    { id: 'journal', icon: <Edit3 size={17} />, label: 'Journal' },
  ];

  return (
    <nav className="sidebar">
      <div className="logo" onClick={() => setActiveTab('dash')}>NX</div>
      {tabs.map(t => (
        <button 
          key={t.id} 
          className={`nb ${activeTab === t.id ? 'on' : ''}`} 
          onClick={() => setActiveTab(t.id)}
        >
          <span className="nb-icon">{t.icon}</span>
          <span className="tip">{t.label}</span>
        </button>
      ))}
      <div className="sp"></div>
      <button 
        className={`nb ${activeTab === 'settings' ? 'on' : ''}`} 
        onClick={() => setActiveTab('settings')}
      >
        <span className="nb-icon"><Settings size={17} /></span>
        <span className="tip">Settings</span>
      </button>
      
      {state.isAuthenticated ? (
        <button className="nb" onClick={logout}>
          <span className="nb-icon" style={{color: 'var(--red)'}}><LogOut size={17} /></span>
          <span className="tip">Logout</span>
        </button>
      ) : (
        <button className="nb" onClick={() => setAuthView('login')}>
          <span className="nb-icon" style={{color: 'var(--blue)'}}><Cloud size={17} /></span>
          <span className="tip">Cloud Sync</span>
        </button>
      )}
    </nav>
  );
}

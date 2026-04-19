import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function Settings() {
  const { state: S, api, loadData, showToast } = useAppContext();
  const [name, setName] = useState(S.prefs.name);
  const [apiKey, setApiKey] = useState('');

  const saveName = async () => {
    try {
      await api.updateSettings({ ...S.prefs, name });
      await loadData();
    } catch(e) {}
  };

  const saveKey = async () => {
    if (!apiKey) return;
    try {
      await api.updateApiKey(apiKey);
      await loadData();
      showToast('API key saved! AI unlocked');
      setApiKey('');
    } catch(e) {}
  };

  const togglePref = async (k) => {
    try {
      const p = { ...S.prefs, [k]: !S.prefs[k] };
      await api.updateSettings(p);
      await loadData();
    } catch(e) {}
  };

  return (
    <section className="sec on">
      <div className="ph"><div className="page-title">Settings</div></div>
      <div style={{ maxWidth: '600px' }}>
        
        <div className="card" style={{ marginBottom: '14px' }}>
          <h2 style={{ marginBottom: '14px' }}>Profile</h2>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div style={{ width: '56px', height: '56px', background: 'var(--gold-d)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', border: '1px solid rgba(245,158,11,0.2)', color: 'var(--gold)', fontWeight: 'bold' }}>USER</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: 'var(--text3)', marginBottom: '5px' }}>Display Name</div>
              <input type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} onBlur={saveName} />
            </div>
          </div>
        </div>
        
        <div className="card" style={{ marginBottom: '14px' }}>
          <h2 style={{ marginBottom: '7px' }}>AI Integration</h2>
          <p style={{ fontSize: '13px', color: 'var(--text3)', marginBottom: '13px' }}>Connect your Gemini API key to unlock all AI features.</p>
          <div style={{ display: 'flex', gap: '9px' }}>
            <input type="password" placeholder={S.apiKeySet ? 'Key is set (enter to update)' : 'AIzaSy-...'} value={apiKey} onChange={e => setApiKey(e.target.value)} />
            <button className="btn btn-p" onClick={saveKey}>Save Key</button>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '7px' }}>Stored locally in DB. Only sent to Gemini API.</p>
        </div>
        
        <div className="card" style={{ marginBottom: '14px' }}>
          <h2 style={{ marginBottom: '14px' }}>Preferences</h2>
          <div className="srow">
            <div><div style={{ fontSize: '14px' }}>Desktop Notifications</div><div style={{ fontSize: '12px', color: 'var(--text3)' }}>Timer alerts and reminders</div></div>
            <div className={`tog ${S.prefs.notif ? 'on' : ''}`} onClick={() => togglePref('notif')}></div>
          </div>
          <div className="srow">
            <div><div style={{ fontSize: '14px' }}>Sound Effects</div><div style={{ fontSize: '12px', color: 'var(--text3)' }}>Timer chimes and completion sounds</div></div>
            <div className={`tog ${S.prefs.sound ? 'on' : ''}`} onClick={() => togglePref('sound')}></div>
          </div>
          <div className="srow">
            <div><div style={{ fontSize: '14px' }}>Daily AI Insights</div><div style={{ fontSize: '12px', color: 'var(--text3)' }}>Auto-generate morning insights</div></div>
            <div className={`tog ${S.prefs.ai ? 'on' : ''}`} onClick={() => togglePref('ai')}></div>
          </div>
        </div>
        
      </div>
    </section>
  );
}

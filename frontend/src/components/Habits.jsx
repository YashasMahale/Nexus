import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function Habits() {
  const { state: S, api, loadData, showToast } = useAppContext();
  const [formOpen, setFormOpen] = useState(false);
  const [habit, setHabit] = useState({ name: '', emoji: '' });

  const getDays = () => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const days = getDays();
  const today = new Date().toISOString().split('T')[0];

  const add = async () => {
    if (!habit.name.trim()) return;
    try {
      await api.createHabit({ name: habit.name, emoji: habit.emoji || '' });
      setHabit({ name: '', emoji: '' });
      setFormOpen(false);
      await loadData();
      showToast('Habit added!');
    } catch(e) {}
  };

  const toggle = async (id, di) => {
    try {
      await api.toggleHabit(id, days[di]);
      await loadData();
    } catch(e) {}
  };

  const del = async (id) => {
    try { await api.deleteHabit(id); await loadData(); } catch(e) {}
  };

  let tot = 0, dn = 0;
  S.habits.forEach(h => days.forEach(d => { tot++; if (h.comp[d]) dn++; }));
  const sc = tot ? Math.round(dn / tot * 100) : 0;

  const scores = days.map(d => {
    const dnd = S.habits.filter(h => h.comp[d]).length;
    return S.habits.length ? Math.round(dnd / S.habits.length * 100) : 0;
  });

  const chartData = {
    labels: days.map(d => new Date(d).toLocaleDateString('en', { weekday: 'short' })),
    datasets: [{
      data: scores, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.08)', fill: true, tension: 0.4, pointBackgroundColor: '#10b981', pointRadius: 3
    }]
  };

  return (
    <section className="sec on">
      <div className="ph">
        <div><div className="page-title">Habit Tracker</div><div className="page-sub">Build consistency - last 7 days</div></div>
        <button className="btn btn-p" onClick={() => setFormOpen(!formOpen)}>+ Add Habit</button>
      </div>

      <div className="gm">
        <div>
          {formOpen && (
            <div className="card" style={{ marginBottom: '13px' }}>
              <h2 style={{ marginBottom: '11px' }}>New Habit</h2>
              <div style={{ display: 'flex', gap: '9px' }}>
                <input type="text" placeholder="Habit name..." value={habit.name} onChange={e => setHabit({...habit, name: e.target.value})} onKeyDown={e=>e.key==='Enter'&&add()} />
                <input type="text" placeholder="Tag" style={{ width: '72px' }} value={habit.emoji} onChange={e => setHabit({...habit, emoji: e.target.value})} />
                <button className="btn btn-p" onClick={add}>Add</button>
                <button className="btn btn-g" onClick={() => setFormOpen(false)}>Cancel</button>
              </div>
            </div>
          )}
          
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', alignItems: 'center' }}>
              <h2>Daily Habits</h2>
              <div style={{ display: 'flex', gap: '2px' }}>
                {['M','T','W','T','F','S','S'].map((d,i) => <span key={i} style={{ fontSize: '11px', color: 'var(--text3)', width: '23px', textAlign: 'center' }}>{d}</span>)}
              </div>
            </div>
            
            <div>
              {S.habits.length ? S.habits.map(h => (
                <div key={h.id} className="hr">
                  <span style={{ fontSize: '16px' }}>{h.emoji}</span>
                  <span style={{ fontSize: '13px', minWidth: '110px' }}>{h.name}</span>
                  <div style={{ display: 'flex', gap: '3px' }}>
                    {days.map((d, i) => (
                      <div key={d} className={`hd ${h.comp[d]?'ok':''} ${d===today?'td':''}`} onClick={() => toggle(h.id, i)}>
                        {h.comp[d] ? 'v' : ''}
                      </div>
                    ))}
                  </div>
                  <button className="del-btn" onClick={() => del(h.id)}>x</button>
                </div>
              )) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '18px' }}>No habits yet - add one above!</div>}
            </div>
          </div>
        </div>
        
        <div>
          <div className="card" style={{ marginBottom: '14px' }}>
            <h2 style={{ marginBottom: '14px' }}>Weekly Score</h2>
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: '52px', fontWeight: 600, color: 'var(--gold)' }}>{sc}%</div>
              <div style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '3px' }}>completion this week</div>
            </div>
            <div className="pb"><div className="pf" style={{ width: `${sc}%` }}></div></div>
          </div>
          
          <div className="card">
            <h2 style={{ marginBottom: '13px' }}>Trend</h2>
            <div className="cw" style={{ height: '170px' }}>
              <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#475569', font: { size: 10 } } }, y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#475569', font: { size: 10 } }, min: 0, max: 100 } } }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

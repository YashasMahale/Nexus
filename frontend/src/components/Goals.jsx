import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function Goals() {
  const { state: S, api, loadData, showToast } = useAppContext();
  const [formOpen, setFormOpen] = useState(false);
  const [goal, setGoal] = useState({ title: '', dead: '', desc: '', cat: 'Career' });

  const add = async () => {
    if (!goal.title.trim()) return;
    try {
      await api.createGoal(goal);
      setGoal({ title: '', dead: '', desc: '', cat: 'Career' });
      setFormOpen(false);
      await loadData();
      showToast('Goal created!');
    } catch(e) {}
  };

  const updatePct = async (id, pct) => {
    try {
      await api.updateGoalPct(id, parseInt(pct));
      await loadData();
    } catch(e) {}
  };

  const del = async (id) => {
    try {
      await api.deleteGoal(id);
      await loadData();
    } catch(e) {}
  };

  const cc = { Career: 'tb', Health: 'tn', Finance: 'tg', Learning: 'tr', Personal: 'tp' };

  return (
    <section className="sec on">
      <div className="ph">
        <div><div className="page-title">Goals Tracker</div><div className="page-sub">Dream big. Track smart.</div></div>
        <button className="btn btn-p" onClick={() => setFormOpen(!formOpen)}>+ New Goal</button>
      </div>

      {formOpen && (
        <div className="card" style={{ marginBottom: '18px' }}>
          <h2 style={{ marginBottom: '13px' }}>New Goal</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
            <input type="text" placeholder="Goal title..." value={goal.title} onChange={e => setGoal({...goal, title: e.target.value})} />
            <input type="text" placeholder="Target (e.g. June 2025)" value={goal.dead} onChange={e => setGoal({...goal, dead: e.target.value})} />
          </div>
          <div style={{ display: 'flex', gap: '9px' }}>
            <input type="text" placeholder="Description" style={{ flex: 1 }} value={goal.desc} onChange={e => setGoal({...goal, desc: e.target.value})} />
            <select style={{ width: '130px' }} value={goal.cat} onChange={e => setGoal({...goal, cat: e.target.value})}>
              {['Career','Health','Finance','Learning','Personal'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button className="btn btn-p" onClick={add}>Save</button>
            <button className="btn btn-g" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="g3">
        {S.goals.length ? S.goals.map(g => (
          <div key={g.id} className="gc">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '13px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 500 }}>{g.title}</div>
                <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '3px' }}>{g.dead ? 'Due: ' + g.dead : ''}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                <span style={{ fontSize: '22px', fontWeight: 600, color: 'var(--gold)' }}>{g.pct}%</span>
                <span className={`tag ${cc[g.cat] || 'tg'}`} style={{ fontSize: '10px' }}>{g.cat}</span>
              </div>
            </div>
            {g.desc && <div style={{ fontSize: '12px', color: 'var(--text3)', marginBottom: '10px' }}>{g.desc}</div>}
            <div className="pb" style={{ marginBottom: '9px' }}>
              <div className="pf" style={{ width: `${g.pct}%` }}></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="range" min="0" max="100" value={g.pct} onInput={e => updatePct(g.id, e.target.value)} style={{ flex: 1 }} />
              <button className="del-btn" onClick={() => del(g.id)}>x</button>
            </div>
          </div>
        )) : <div style={{ gridColumn: '1/-1', color: 'var(--text3)', textAlign: 'center', padding: '40px', fontSize: '14px' }}>No goals yet - dream big and create one!</div>}
      </div>
    </section>
  );
}

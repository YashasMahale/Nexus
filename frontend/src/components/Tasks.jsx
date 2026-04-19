import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Tasks() {
  const { state: S, api, loadData, showToast } = useAppContext();
  const [text, setText] = useState('');
  const [pri, setPri] = useState('med');
  const [cat, setCat] = useState('');
  const [filter, setFilter] = useState('all');
  const [showOlder, setShowOlder] = useState(false);

  const add = async () => {
    if (!text.trim()) return;
    try {
      await api.createTask({ text, pri, cat: cat || 'General' });
      setText(''); setCat('');
      await loadData();
      showToast('Task added!');
    } catch(e) {}
  };

  const toggle = async (id) => {
    try { await api.toggleTask(id); await loadData(); } catch(e){}
  };

  const del = async (id) => {
    try { await api.deleteTask(id); await loadData(); } catch(e){}
  };

  const active = S.tasks.filter(t => !t.done && (filter === 'all' || t.pri === filter));
  const doneTasks = S.tasks.filter(t => t.done);
  
  const pastWeekDate = new Date();
  pastWeekDate.setDate(pastWeekDate.getDate() - 7);
  
  const recentDone = doneTasks.filter(t => t.completed_at && new Date(t.completed_at) >= pastWeekDate);
  const olderDone = doneTasks.filter(t => !t.completed_at || new Date(t.completed_at) < pastWeekDate);
  
  const pct = S.tasks.length ? Math.round(doneTasks.length / S.tasks.length * 100) : 0;

  const cats = {};
  S.tasks.forEach(t => cats[t.cat] = (cats[t.cat] || 0) + 1);
  const chartData = {
    labels: Object.keys(cats),
    datasets: [{ data: Object.values(cats), backgroundColor: ['#f59e0b','#3b82f6','#10b981','#ef4444','#8b5cf6','#f97316'], borderWidth: 0 }]
  };

  const priCls = { high: 'tr', med: 'tg', low: 'tn' };

  return (
    <section className="sec on">
      <div className="ph">
        <div><div className="page-title">Task Manager</div><div className="page-sub">{S.tasks.filter(t=>!t.done).length} active tasks</div></div>
      </div>
      <div className="gm">
        <div>
          <div className="card" style={{ marginBottom: '14px' }}>
            <h2 style={{ marginBottom: '13px' }}>New Task</h2>
            <div style={{ display: 'flex', gap: '9px', marginBottom: '9px' }}>
              <input type="text" value={text} onChange={e=>setText(e.target.value)} placeholder="What needs to be done?" onKeyDown={e=>e.key==='Enter'&&add()} />
              <select style={{ width: '115px' }} value={pri} onChange={e=>setPri(e.target.value)}>
                <option value="high">High</option><option value="med">Medium</option><option value="low">Low</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '9px' }}>
              <input type="text" value={cat} onChange={e=>setCat(e.target.value)} placeholder="Category (Work, Personal...)" style={{ flex: 1 }} />
              <button className="btn btn-p" onClick={add}>+ Add</button>
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '11px' }}>
            <h3>Active</h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['all','high','med','low'].map(f => (
                <button key={f} className="btn btn-g" style={{ fontSize: '11px', padding: '3px 9px', background: filter===f?'var(--surface-h)':'' }} onClick={()=>setFilter(f)}>
                  {f==='all'?'All':f==='high'?'High':f==='med'?'Med':'Low'}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            {active.length ? active.map(t => (
              <div key={t.id} className="ti" onClick={()=>toggle(t.id)}>
                <div className="tck"></div>
                <div className="tt">{t.text}</div>
                <span className={`tag ${priCls[t.pri]}`} style={{ fontSize: '10px' }}>{t.pri}</span>
                <span style={{ fontSize: '11px', color: 'var(--text3)' }}>{t.cat}</span>
                <button className="del-btn" onClick={(e)=>{e.stopPropagation();del(t.id);}}>x</button>
              </div>
            )) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '14px' }}>All caught up!</div>}
          </div>
          
          <h3 style={{ margin: '18px 0 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Completed (Last 7 Days)</span>
            {olderDone.length > 0 && (
              <button onClick={() => setShowOlder(!showOlder)} style={{ fontSize: '10px', padding: '3px 7px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text3)', cursor: 'pointer' }}>
                {showOlder ? 'Hide Older' : `Show Older (${olderDone.length})`}
              </button>
            )}
          </h3>
          <div>
            {recentDone.length ? recentDone.map(t => (
              <div key={t.id} className="ti done" onClick={()=>toggle(t.id)}>
                <div className="tck">v</div>
                <div className="tt">{t.text}</div>
                <span className={`tag ${priCls[t.pri]}`} style={{ fontSize: '10px' }}>{t.pri}</span>
                <span style={{ fontSize: '11px', color: 'var(--text3)' }}>{t.completed_at ? new Date(t.completed_at).toLocaleDateString(undefined, {weekday: 'short'}) : t.cat}</span>
                <button className="del-btn" onClick={(e)=>{e.stopPropagation();del(t.id);}}>x</button>
              </div>
            )) : <div style={{ color: 'var(--text3)', fontSize: '12px', padding: '6px' }}>No completed tasks this week</div>}
          </div>
          
          {showOlder && olderDone.length > 0 && (
            <>
              <h3 style={{ margin: '18px 0 10px', fontSize: '12px', color: 'var(--text3)' }}>Older Completed Tasks</h3>
              <div>
                {olderDone.map(t => (
                  <div key={t.id} className="ti done" onClick={()=>toggle(t.id)}>
                    <div className="tck">v</div>
                    <div className="tt">{t.text}</div>
                    <span className={`tag ${priCls[t.pri]}`} style={{ fontSize: '10px' }}>{t.pri}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text3)' }}>{t.cat}</span>
                    <button className="del-btn" onClick={(e)=>{e.stopPropagation();del(t.id);}}>x</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        
        <div>
          <div className="card" style={{ marginBottom: '14px' }}>
            <h2 style={{ marginBottom: '14px' }}>Progress</h2>
            <div className="g2-auto" style={{ marginBottom: '13px' }}>
              <div style={{ textAlign: 'center', padding: '14px', background: 'var(--gold-d)', borderRadius: '11px', border: '1px solid rgba(245,158,11,0.2)' }}>
                <div style={{ fontSize: '26px', fontWeight: 600, color: 'var(--gold)' }}>{S.tasks.length}</div>
                <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '3px' }}>Total</div>
              </div>
              <div style={{ textAlign: 'center', padding: '14px', background: 'var(--green-d)', borderRadius: '11px', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div style={{ fontSize: '26px', fontWeight: 600, color: 'var(--green)' }}>{doneTasks.length}</div>
                <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '3px' }}>Done</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text2)' }}>Completion</span>
              <span style={{ fontSize: '12px', fontWeight: 500 }}>{pct}%</span>
            </div>
            <div className="pb"><div className="pf green" style={{ width: `${pct}%` }}></div></div>
          </div>
          <div className="card">
            <h2 style={{ marginBottom: '13px' }}>By Category</h2>
            <div className="cw" style={{ height: '170px' }}>
              {Object.keys(cats).length ? <Doughnut data={chartData} options={{ responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 9 } } } }} /> : <div/>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

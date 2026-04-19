import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Dashboard({ setActiveTab }) {
  const { state: S, showToast, loadData, api } = useAppContext();
  const [insight, setInsight] = useState('"Every great achievement starts with a decision to try. Build momentum - start today."');
  
  const h = new Date().getHours();
  const greeting = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const curDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const tasksDone = S.tasks.filter(t => t.done).length;
  const avgGoal = S.goals.length ? Math.round(S.goals.reduce((s, g) => s + g.pct, 0) / S.goals.length) : 0;
  const focusHrs = (S.sessions.reduce((s, f) => s + f.dur, 0) / 3600).toFixed(1);
  
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = d.toISOString().split('T')[0];
    if (S.habits.some(h => Object.keys(h.comp).includes(k) && h.comp[k])) streak++; else break;
  }

  const activeTasks = S.tasks.filter(t => !t.done).slice(0, 5);
  const activeGoals = S.goals.slice(0, 3);
  const activeHabits = S.habits.slice(0, 5);

  const getDayStr = () => new Date().toISOString().split('T')[0];

  const toggleHabitToday = async (id) => {
    try {
      await api.toggleHabit(id, getDayStr());
      await loadData();
      showToast('Habit toggled!');
    } catch (e) {
      showToast('Error');
    }
  };

  const getInsight = async () => {
    setInsight("Generating insight...");
    try {
      const res = await api.generateInsight({
        done: tasksDone,
        total: S.tasks.length,
        goals: S.goals.length,
        focus_hours: focusHrs
      });
      setInsight('"' + res.content.replace(/"/g, '') + '"');
    } catch (e) {
      setInsight('"Settings > Set API key to unlock."');
    }
  };

  const getPastDays = () => {
    return Array.from({length: 7}, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d;
    });
  };

  const pastDays = getPastDays();
  const labels = pastDays.map(d => d.toLocaleDateString('en-US', { weekday: 'short' }));
  
  const tasksData = pastDays.map(d => {
    const ds = d.toISOString().split('T')[0];
    return S.tasks.filter(t => t.done && t.completed_at && t.completed_at.startsWith(ds)).length;
  });

  const focusData = pastDays.map(d => {
    const ds = d.toISOString().split('T')[0];
    const sForDay = S.sessions.filter(s => s.date && s.date.startsWith(ds));
    return parseFloat((sForDay.reduce((sum, s) => sum + s.dur, 0) / 3600).toFixed(1));
  });

  const chartData = {
    labels: labels,
    datasets: [
      { label: 'Tasks', data: tasksData, backgroundColor: 'rgba(245,158,11,0.75)', borderRadius: 5 },
      { label: 'Focus(h)', data: focusData, backgroundColor: 'rgba(59,130,246,0.5)', borderRadius: 5 }
    ]
  };

  return (
    <section className="sec on">
      <div className="ph">
        <div>
          <div className="page-title">Good <span>{greeting}</span>, <span className="gt">{S.prefs.name}</span></div>
          <div className="page-sub">{curDate}</div>
        </div>
        <div style={{ display: 'flex', gap: '9px' }}>
          <button className="btn btn-g" onClick={() => setActiveTab('ai')}>Ask AI</button>
          <button className="btn btn-p" onClick={() => setActiveTab('tasks')}>+ Quick Task</button>
        </div>
      </div>
      
      <div className="g4" style={{ marginBottom: '18px' }}>
        <div className="sc" style={{ '--ac': 'var(--gold)' }}><div className="sc-icon" style={{ '--ib': 'var(--gold-d)' }}>v</div><div className="sc-label">Tasks Done</div><div className="sc-val">{tasksDone}</div><div className="sc-ch" style={{ color: 'var(--green)' }}>↑ Keep going!</div></div>
        <div className="sc" style={{ '--ac': 'var(--blue)' }}><div className="sc-icon" style={{ '--ib': 'var(--blue-d)' }}>o</div><div className="sc-label">Goals Progress</div><div className="sc-val">{avgGoal}%</div><div className="sc-ch" style={{ color: 'var(--blue)' }}>Avg completion</div></div>
        <div className="sc" style={{ '--ac': 'var(--green)' }}><div className="sc-icon" style={{ '--ib': 'var(--green-d)' }}>-</div><div className="sc-label">Focus Hours</div><div className="sc-val">{focusHrs}h</div><div className="sc-ch" style={{ color: 'var(--green)' }}>Deep work logged</div></div>
        <div className="sc" style={{ '--ac': 'var(--purple)' }}><div className="sc-icon" style={{ '--ib': 'var(--purple-d)' }}>S</div><div className="sc-label">Habit Streak</div><div className="sc-val">{streak}</div><div className="sc-ch" style={{ color: 'var(--purple)' }}>Days in a row</div></div>
      </div>
      
      <div className="gm" style={{ marginBottom: '18px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}><h2>Weekly Activity</h2><span className="tag tg">This Week</span></div>
          <div className="cw" style={{ height: '210px' }}><Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false }} /></div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}><h2>Today's Tasks</h2><button className="btn btn-g" style={{ padding: '5px 10px', fontSize: '11px' }} onClick={() => setActiveTab('tasks')}>View all -></button></div>
          <div>
            {activeTasks.length ? activeTasks.map(t => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { api.toggleTask(t.id).then(loadData) }}>
                <div style={{ width: '15px', height: '15px', borderRadius: '4px', border: `2px solid ${t.pri==='high'?'var(--red)':t.pri==='med'?'var(--gold)':'var(--green)'}`, flexShrink: 0 }}></div>
                <span style={{ fontSize: '13px', flex: 1 }}>{t.text}</span>
                <span style={{ fontSize: '10px', color: 'var(--text3)' }}>{t.cat}</span>
              </div>
            )) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '16px' }}>No active tasks</div>}
          </div>
        </div>
      </div>
      
      <div className="g3">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}><h2>Goals</h2><button className="btn btn-g" style={{ padding: '5px 10px', fontSize: '11px' }} onClick={() => setActiveTab('goals')}>View -></button></div>
          <div>
            {activeGoals.length ? activeGoals.map(g => (
              <div key={g.id} style={{ marginBottom: '11px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '5px' }}><span>{g.title}</span><span style={{ color: 'var(--gold)', fontWeight: 500 }}>{g.pct}%</span></div>
                <div className="pb"><div className="pf" style={{ width: `${g.pct}%` }}></div></div>
              </div>
            )) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '10px' }}>No goals set</div>}
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}><h2>Today's Habits</h2><button className="btn btn-g" style={{ padding: '5px 10px', fontSize: '11px' }} onClick={() => setActiveTab('habits')}>View -></button></div>
          <div>
            {activeHabits.length ? activeHabits.map(h => {
              const dn = h.comp[getDayStr()];
              return (
                <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '7px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => toggleHabitToday(h.id)}>
                  <span style={{ fontSize: '13px', flex: 1 }}>{h.name}</span>
                  <div style={{ width: '19px', height: '19px', borderRadius: '5px', border: `2px solid ${dn?'var(--green)':'var(--border)'}`, background: dn?'var(--green)':'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>{dn?'v':''}</div>
                </div>
              );
            }) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '10px' }}>No habits tracked</div>}
          </div>
        </div>
        <div className="card card-g">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '13px' }}><h2>AI Insight</h2><span className="tag tg">Gemini</span></div>
          <div style={{ fontSize: '13px', color: 'var(--text2)', lineHeight: 1.75, fontStyle: 'italic' }}>{insight}</div>
          <button className="btn btn-g" style={{ marginTop: '13px', width: '100%', fontSize: '12px' }} onClick={getInsight}>New Insight</button>
        </div>
      </div>
    </section>
  );
}

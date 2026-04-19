import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';

const TM = { pomo: 1500, short: 300, long: 900 };
const TL = { pomo: 'Focus', short: 'Short Break', long: 'Long Break' };

export default function FocusTimer() {
  const { state: S, api, loadData, showToast } = useAppContext();
  
  const [mode, setMode] = useState('pomo');
  const [secs, setSecs] = useState(TM.pomo);
  const [run, setRun] = useState(false);
  const [task, setTask] = useState('');
  const [sessCnt, setSessCnt] = useState(0);
  
  const timerRef = useRef(null);

  useEffect(() => {
    if (run) {
      timerRef.current = setInterval(() => {
        setSecs(s => {
          if (s <= 1) {
            clearInterval(timerRef.current);
            setRun(false);
            setSessCnt(c => c + 1);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [run]);

  useEffect(() => {
    if (secs === 0 && !run) {
      if (mode === 'pomo') {
        api.createSession({ task: task || 'Focus', dur: TM.pomo }).then(() => loadData());
        showToast('Pomodoro done! Take a break.');
      } else {
        showToast('Break over! Back to work.');
      }
      const nextMode = mode === 'pomo' ? ((sessCnt + 1) % 4 === 0 ? 'long' : 'short') : 'pomo';
      handleMode(nextMode);
    }
  }, [secs, run]);

  const handleMode = (m) => {
    setMode(m);
    setSecs(TM[m]);
    setRun(false);
  };

  const toggleT = () => setRun(!run);
  const resetT = () => { setRun(false); setSecs(TM[mode]); };
  const skipT = () => { setRun(false); setSecs(0); };

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sc = (s % 60).toString().padStart(2, '0');
    return `${m}:${sc}`;
  };

  const pct = secs / TM[mode];
  const offset = 723 * (1 - pct);

  const todSessions = S.sessions.filter(s => new Date(s.date).toDateString() === new Date().toDateString());

  return (
    <section className="sec on">
      <div className="ph"><div><div className="page-title">Focus Mode</div><div className="page-sub">Deep work sessions - no distractions</div></div></div>
      <div style={{ maxWidth: '540px', margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '28px' }}>
          <button className={`btn ${mode === 'pomo' ? 'btn-p' : 'btn-g'}`} onClick={() => handleMode('pomo')}>Pomodoro (25m)</button>
          <button className={`btn ${mode === 'short' ? 'btn-p' : 'btn-g'}`} onClick={() => handleMode('short')}>Short (5m)</button>
          <button className={`btn ${mode === 'long' ? 'btn-p' : 'btn-g'}`} onClick={() => handleMode('long')}>Long (15m)</button>
        </div>
        
        <div className="timer-ring">
          <svg width="260" height="260" viewBox="0 0 260 260">
            <circle cx="130" cy="130" r="115" stroke="rgba(255,255,255,0.05)" strokeWidth="7" fill="none" />
            <circle cx="130" cy="130" r="115" stroke="#f59e0b" strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="723" strokeDashoffset={offset} className="pring" style={{ transition: 'stroke-dashoffset 1s linear' }} />
          </svg>
          <div className="timer-center">
            <div className="timer-num">{formatTime(secs)}</div>
            <div style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '1px' }}>{TL[mode]}</div>
          </div>
        </div>
        
        <div style={{ marginBottom: '22px', textAlign: 'center' }}>
          <input type="text" placeholder="What are you working on?" style={{ textAlign: 'center', background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', borderRadius: 0, fontSize: '14px', color: 'var(--text2)', padding: '7px 0' }} value={task} onChange={e => setTask(e.target.value)} />
        </div>
        
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button className="btn btn-g" onClick={resetT}>Reset</button>
          <button className="btn btn-p" onClick={toggleT} style={{ padding: '10px 30px', fontSize: '14px' }}>{run ? 'Pause' : 'Start'}</button>
          <button className="btn btn-g" onClick={skipT}>Skip</button>
        </div>
        
        <div style={{ marginTop: '28px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginBottom: '9px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Session Progress</div>
          <div style={{ display: 'flex', gap: '7px', justifyContent: 'center' }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{ width: '11px', height: '11px', borderRadius: '3px', background: i < (sessCnt % 4) ? 'var(--gold)' : 'var(--border)' }}></div>
            ))}
          </div>
        </div>
        
        <div className="card" style={{ marginTop: '24px' }}>
          <h2 style={{ marginBottom: '13px' }}>Today's Sessions</h2>
          {todSessions.length ? todSessions.map(s => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
              <span style={{ color: 'var(--text2)' }}>{s.task}</span>
              <div style={{ display: 'flex', gap: '12px', color: 'var(--text3)' }}>
                <span>{Math.round(s.dur / 60)}m</span>
                <span>{new Date(s.date).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          )) : <div style={{ fontSize: '13px', color: 'var(--text3)', textAlign: 'center', padding: '10px' }}>Start your first focus block!</div>}
        </div>
      </div>
    </section>
  );
}

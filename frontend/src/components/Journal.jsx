import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function Journal() {
  const { state: S, api, loadData, showToast } = useAppContext();
  const [formOpen, setFormOpen] = useState(false);
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('Neutral');
  const [insight, setInsight] = useState('Analyze your entries for personalized insights.');

  const save = async () => {
    if (!content.trim()) return;
    try {
      await api.createJournal({ content, mood, words: content.split(/\s+/).length });
      setContent('');
      setFormOpen(false);
      await loadData();
      showToast('Entry saved');
    } catch(e) {}
  };

  const del = async (id) => {
    try { await api.deleteJournal(id); await loadData(); } catch(e) {}
  };

  const setM = (m) => { setMood(m); showToast('Mood: ' + m); };

  const analyze = async () => {
    if (!S.apiKeySet) { showToast('Set API key in Settings first'); return; }
    if (!S.journal.length) { showToast('No entries to analyze'); return; }
    
    setInsight('Analyzing your journal...');
    try {
      const res = await api.analyzeJournal(S.journal.slice(0, 5).map(e => e.content));
      setInsight(res.content);
      showToast('Journal analyzed');
    } catch(e) {
      setInsight('Connection error. Check your API key.');
    }
  };

  const wordCount = S.journal.reduce((s, e) => s + e.words, 0);

  return (
    <section className="sec on">
      <div className="ph">
        <div><div className="page-title">Journal</div><div className="page-sub">Your private space to reflect and grow</div></div>
        <button className="btn btn-p" onClick={() => setFormOpen(!formOpen)}>+ New Entry</button>
      </div>

      <div className="gm">
        <div>
          {formOpen && (
            <div className="card" style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '13px' }}>
                <h2>New Entry - <span style={{ color: 'var(--gold)' }}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></h2>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text3)' }}>Mood:</span>
                  {['Calm','Neutral','Down','Focused'].map(m => (
                    <button key={m} className="btn btn-g" style={{ padding: '4px 7px', fontSize: '11px', border: mood === m ? '1px solid var(--gold)' : '' }} onClick={() => setM(m)}>{m}</button>
                  ))}
                </div>
              </div>
              <textarea placeholder="What's on your mind today? Write freely... " style={{ width: '100%', height: '170px', resize: 'none', fontFamily: "'Lora', serif", fontSize: '14px', lineHeight: 1.85 }} value={content} onChange={e => setContent(e.target.value)}></textarea>
              <div style={{ display: 'flex', gap: '9px', marginTop: '11px' }}>
                <button className="btn btn-p" onClick={save}>Save</button>
                <button className="btn btn-g" onClick={() => setFormOpen(false)}>Cancel</button>
              </div>
            </div>
          )}

          <div>
            {S.journal.length ? S.journal.map(e => (
              <div key={e.id} className="je">
                <div className="jd">{new Date(e.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
                <div className="jx">{e.content.substring(0, 160)}{e.content.length > 160 ? '...' : ''}</div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '11px', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--gold)', textTransform: 'uppercase' }}>{e.mood}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text3)' }}>{e.words} words</span>
                  <button className="del-btn" style={{ marginLeft: 'auto' }} onClick={() => del(e.id)}>x</button>
                </div>
              </div>
            )) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '28px' }}>Your first journal entry awaits</div>}
          </div>
        </div>
        
        <div>
          <div className="card" style={{ marginBottom: '14px' }}>
            <h2 style={{ marginBottom: '14px' }}>Writing Stats</h2>
            <div className="g2-auto">
              <div style={{ textAlign: 'center', padding: '13px', background: 'var(--blue-d)', borderRadius: '10px' }}>
                <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--blue)' }}>{S.journal.length}</div>
                <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '3px' }}>Entries</div>
              </div>
              <div style={{ textAlign: 'center', padding: '13px', background: 'var(--gold-d)', borderRadius: '10px' }}>
                <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--gold)' }}>{wordCount.toLocaleString()}</div>
                <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '3px' }}>Words</div>
              </div>
            </div>
          </div>
          
          <div className="card" style={{ marginBottom: '14px' }}>
            <h2 style={{ marginBottom: '11px' }}>Mood Timeline</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', padding: '2px 0' }}>
              {S.journal.length ? S.journal.slice(0, 20).map(e => (
                <span key={e.id} title={new Date(e.date).toLocaleDateString()} style={{ fontSize: '10px', color: 'var(--gold)', textTransform: 'uppercase', border: '1px solid var(--border)', padding: '2px 4px', borderRadius: '4px' }}>{e.mood.substring(0,1)}</span>
              )) : <div style={{ fontSize: '12px', color: 'var(--text3)' }}>Entries appear here</div>}
            </div>
          </div>
          
          <div className="card card-g">
            <h2 style={{ marginBottom: '9px' }}>AI Reflection</h2>
            <div style={{ fontSize: '13px', color: 'var(--text2)', lineHeight: 1.75 }}>{insight}</div>
            <button className="btn btn-g" style={{ marginTop: '13px', width: '100%', fontSize: '12px' }} onClick={analyze}>AI Analyze</button>
          </div>
        </div>
      </div>
    </section>
  );
}

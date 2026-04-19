import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';

export default function AIAssistant() {
  const { state: S, api, showToast, loadData } = useAppContext();
  const [input, setInput] = useState('');
  const [chatHist, setChatHist] = useState([
    { role: 'assistant', content: "Hello! I'm your NEXUS AI, powered by Gemini. I can help you plan your day, crush your goals, boost productivity, or have a thoughtful conversation. What's on your mind?" }
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHist, loading]);

  const send = async (textOveride = null) => {
    const text = textOveride || input.trim();
    if (!text) return;
    
    const newHist = [...chatHist, { role: 'user', content: text }];
    setChatHist(newHist);
    setInput('');
    
    if (!S.apiKeySet) {
      setChatHist([...newHist, { role: 'assistant', content: 'Please set your Gemini API key in Settings to enable AI.' }]);
      return;
    }

    setLoading(true);
    try {
      const msgsData = newHist.filter(m => m.role !== 'system').slice(-10);
      const res = await api.chatWithAi(msgsData);
      setChatHist([...newHist, { role: 'assistant', content: res.content }]);
    } catch (e) {
      setChatHist([...newHist, { role: 'assistant', content: 'Error connecting. Check your API key or connection.' }]);
    }
    setLoading(false);
  };

  const clearChat = () => {
    setChatHist([{ role: 'assistant', content: 'Chat cleared! What can I help you with?' }]);
  };

  const extractTasks = (text) => {
    const regex = /^\s*(?:[-*]|\d+\.)\s+(.+)$/gm;
    const matches = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match[1].trim().length > 3) {
        matches.push(match[1].trim());
      }
    }
    return matches;
  };

  const handleConvert = async (text) => {
    const tasks = extractTasks(text);
    if (!tasks.length) return;
    
    showToast(`Adding ${tasks.length} tasks...`);
    setLoading(true);
    for (const t of tasks) {
      await api.createTask({ text: t, pri: 'med', cat: 'AI Plan' });
    }
    await loadData();
    setLoading(false);
    showToast('AI Plan exported to Tasks!');
  };

  const suggs = [
    { L: 'Plan my day', V: 'Help me plan my day and prioritize tasks' },
    { L: 'Motivate me', V: 'Give me a powerful motivational boost right now' },
    { L: 'Set priorities', V: 'What should I focus on this week to make the most progress?' },
    { L: 'Break down a goal', V: 'Help me break down a big intimidating goal into small steps' },
    { L: 'Productivity tip', V: 'Give me your best productivity tip' },
    { L: 'Beat procrastination', V: 'Help me overcome procrastination right now' }
  ];

  return (
    <section className="sec on">
      <div className="ph">
        <div><div className="page-title">AI Assistant</div><div className="page-sub">Powered by Gemini - your personal AI brain</div></div>
        <div style={{ display: 'flex', gap: '9px', alignItems: 'center' }}>
          <span className="tag tn">Online</span>
          <button className="btn btn-g" onClick={clearChat}>Clear</button>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '7px', marginBottom: '14px', flexWrap: 'wrap' }}>
        {suggs.map((s, i) => (
          <button key={i} className="chip" onClick={() => send(s.V)}>{s.L}</button>
        ))}
      </div>
      
      <div className="chat-wrap">
        <div className="chat-msgs" id="chat-msgs">
          {chatHist.map((m, i) => {
            const potentialTasks = m.role === 'assistant' ? extractTasks(m.content) : [];
            return (
              <div key={i} className={`msg ${m.role === 'user' ? 'u' : 'ai'}`}>
                <div className="mavt">{m.role === 'user' ? 'U' : 'AI'}</div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div className="mbub" dangerouslySetInnerHTML={{ __html: m.content.replace(/\n/g, '<br>') }}></div>
                  {potentialTasks.length > 0 && i !== 0 && (
                    <button className="btn btn-g" style={{ marginTop: '7px', fontSize: '11px', padding: '5px 9px', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => handleConvert(m.content)}>
                      <span>-> Export {potentialTasks.length} items to Task Manager</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="msg ai">
              <div className="mavt">AI</div>
              <div className="mbub"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        
        <div className="chat-in">
          <input type="text" placeholder="Ask me anything..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} disabled={loading} />
          <button className="csend" onClick={() => send()} disabled={loading}>Send</button>
        </div>
      </div>
    </section>
  );
}

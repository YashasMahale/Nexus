import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Finance() {
  const { state: S, api, loadData, showToast } = useAppContext();
  const [formOpen, setFormOpen] = useState(false);
  const [exp, setExp] = useState({ name: '', amt: '', type: 'exp', cat: 'Food' });

  const add = async () => {
    if (!exp.name.trim() || isNaN(exp.amt)) return;
    try {
      await api.createExpense({ name: exp.name, amt: parseFloat(exp.amt), type: exp.type, cat: exp.cat });
      setExp({ name: '', amt: '', type: 'exp', cat: 'Food' });
      setFormOpen(false);
      await loadData();
      showToast('Transaction added!');
    } catch(e) {}
  };

  const del = async (id) => {
    try {
      await api.deleteExpense(id);
      await loadData();
    } catch(e) {}
  };

  const inc = S.expenses.filter(e => e.type === 'inc').reduce((s, e) => s + e.amt, 0);
  const expense = S.expenses.filter(e => e.type === 'exp').reduce((s, e) => s + e.amt, 0);
  const net = inc - expense;

  const cats = {};
  S.expenses.filter(e => e.type === 'exp').forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amt; });
  const labels = Object.keys(cats);
  const data = Object.values(cats);
  const colors = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f97316', '#06b6d4', '#ec4899'];
  
  const chartData = {
    labels,
    datasets: [{ data, backgroundColor: colors.slice(0, data.length), borderWidth: 0 }]
  };

  const em = { Food: 'F', Transport: 'T', Shopping: 'S', Entertainment: 'E', Health: 'H', Bills: 'B', Salary: 'I', Other: 'O' };

  return (
    <section className="sec on">
      <div className="ph">
        <div><div className="page-title">Finance Tracker</div><div className="page-sub">Know where every rupee goes</div></div>
        <button className="btn btn-p" onClick={() => setFormOpen(!formOpen)}>+ Transaction</button>
      </div>
      
      <div className="g3" style={{ marginBottom: '18px' }}>
        <div className="sc" style={{ '--ac': 'var(--green)' }}><div className="sc-label">Total Income</div><div className="sc-val" style={{ color: 'var(--green)' }}>Rs.{inc.toLocaleString()}</div><div className="sc-ch">This month</div></div>
        <div className="sc" style={{ '--ac': 'var(--red)' }}><div className="sc-label">Total Expenses</div><div className="sc-val" style={{ color: 'var(--red)' }}>Rs.{expense.toLocaleString()}</div><div className="sc-ch">This month</div></div>
        <div className="sc" style={{ '--ac': 'var(--gold)' }}><div className="sc-label">Net Balance</div><div className="sc-val" style={{ color: net >= 0 ? 'var(--green)' : 'var(--red)' }}>{net >= 0 ? '+Rs.' : '-Rs.'}{Math.abs(net).toLocaleString()}</div><div className="sc-ch">Running total</div></div>
      </div>

      <div className="gm">
        <div>
          {formOpen && (
            <div className="card" style={{ marginBottom: '13px' }}>
              <h2 style={{ marginBottom: '13px' }}>New Transaction</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px', marginBottom: '9px' }}>
                <input type="text" placeholder="Description" value={exp.name} onChange={e => setExp({...exp, name: e.target.value})} />
                <input type="number" placeholder="Amount (Rs.)" value={exp.amt} onChange={e => setExp({...exp, amt: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '9px' }}>
                <select value={exp.type} onChange={e => setExp({...exp, type: e.target.value})}>
                  <option value="exp">Expense</option>
                  <option value="inc">Income</option>
                </select>
                <select value={exp.cat} onChange={e => setExp({...exp, cat: e.target.value})}>
                  {Object.keys(em).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button className="btn btn-p" onClick={add}>Add</button>
                <button className="btn btn-g" onClick={() => setFormOpen(false)}>Cancel</button>
              </div>
            </div>
          )}

          <div className="card">
            <h2 style={{ marginBottom: '14px' }}>Transactions</h2>
            <div>
              {S.expenses.length ? S.expenses.slice(0, 15).map(e => (
                <div key={e.id} className="ei">
                  <div className="eico" style={{ background: e.type === 'inc' ? 'var(--green-d)' : 'var(--red-d)' }}>{em[e.cat] || '$'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 500 }}>{e.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text3)' }}>{e.cat} · {new Date(e.date).toLocaleDateString()}</div>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: e.type === 'inc' ? 'var(--green)' : 'var(--red)' }}>
                    {e.type === 'inc' ? '+' : '-'}Rs.{e.amt.toLocaleString()}
                  </div>
                  <button className="del-btn" onClick={() => del(e.id)}>x</button>
                </div>
              )) : <div style={{ color: 'var(--text3)', fontSize: '13px', textAlign: 'center', padding: '18px' }}>No transactions yet</div>}
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: '14px' }}>
            <h2 style={{ marginBottom: '11px' }}>By Category</h2>
            <div className="cw" style={{ height: '195px' }}>
              {labels.length ? <Doughnut data={chartData} options={{ responsive: true, maintainAspectRatio: false, cutout: '58%', plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 9 } } } }} /> : <div/>}
            </div>
          </div>
          
          <div className="card">
            <h2 style={{ marginBottom: '11px' }}>Spending Analysis</h2>
            {expense > 0 ? (
              <div>
                <div style={{ marginBottom: '11px' }}>
                  <div style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '4px' }}>
                    Top: <strong style={{ color: 'var(--gold)' }}>{labels[data.indexOf(Math.max(...data))]}</strong> ({Math.round(Math.max(...data) / expense * 100)}%)
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text2)' }}>Total: <strong>Rs.{expense.toLocaleString()}</strong></div>
                </div>
                {labels.map((l, i) => (
                  <div key={l} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                      <span style={{ color: 'var(--text2)' }}>{l}</span>
                      <span style={{ color: 'var(--text3)' }}>Rs.{data[i].toLocaleString()}</span>
                    </div>
                    <div className="pb">
                      <div style={{ height: '100%', borderRadius: '4px', background: colors[i], width: `${Math.round(data[i] / expense * 100)}%`, transition: 'width 0.8s' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div style={{ fontSize: '13px', color: 'var(--text2)' }}>Add transactions to see analysis.</div>}
          </div>
        </div>
      </div>
    </section>
  );
}

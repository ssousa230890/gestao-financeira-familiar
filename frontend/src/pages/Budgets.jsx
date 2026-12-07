import { useEffect, useState } from 'react';
import { api, fmtBRL } from '../api.js';

export default function Budgets() {
  const [data, setData] = useState(null);
  const [goals, setGoals] = useState([]);
  const [error, setError] = useState('');
  const [deposit, setDeposit] = useState({});

  async function load() {
    const dash = await api('/dashboard?month=2026-12');
    setData(dash);
    setGoals(await api('/goals'));
  }

  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  async function addDeposit(goal) {
    const amount = Number(deposit[goal.id] || 0);
    if (!amount || amount <= 0) return;
    await api(`/goals/${goal.id}/deposit`, { method: 'POST', body: JSON.stringify({ amount }) });
    setDeposit({ ...deposit, [goal.id]: '' });
    await load();
  }

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p>Carregando…</p>;

  return (
    <div>
      <h2>Orçamentos e metas</h2>
      <p className="subtitle">Limites mensais por categoria e poupança da família — dezembro de 2026.</p>

      <div className="card" style={{ marginBottom: 18 }}>
        <h3>Orçamento mensal por categoria</h3>
        {data.budgets.map((b) => {
          const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
          const left = b.limit - b.spent;
          return (
            <div className="bar-row" key={b.id}>
              <div className="top">
                <span>{b.category}</span>
                <span>{fmtBRL(b.spent)} de {fmtBRL(b.limit)} — {left >= 0 ? `restam ${fmtBRL(left)}` : `estourou ${fmtBRL(-left)}`} ({pct}%)</span>
              </div>
              <div className="bar"><div style={{ width: pct + '%', background: pct > 90 ? '#dc2626' : pct > 70 ? '#ca8a04' : '#059669' }} /></div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>Metas / poupança</h3>
        {goals.map((g) => {
          const pct = Math.min(100, Math.round((Number(g.current) / Number(g.target)) * 100));
          return (
            <div className="goal" key={g.id}>
              <div className="bar-row">
                <div className="top">
                  <span><strong>{g.name}</strong> {g.deadline ? `· até ${g.deadline.split('-').reverse().join('/')}` : ''}</span>
                  <span>{fmtBRL(g.current)} de {fmtBRL(g.target)} ({pct}%)</span>
                </div>
                <div className="bar"><div style={{ width: pct + '%', background: '#2563eb' }} /></div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input type="number" min="0" step="0.01" placeholder="Aporte (R$)" style={{ maxWidth: 180 }}
                  value={deposit[g.id] || ''} onChange={(e) => setDeposit({ ...deposit, [g.id]: e.target.value })} />
                <button className="btn small" onClick={() => addDeposit(g)}>Adicionar aporte</button>
              </div>
            </div>
          );
        })}
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 8 }}>
          Membros da família: Carlos (Pai), Ana (Mãe) e Pedro (Filho). Os aportes somam ao valor guardado da meta.
        </p>
      </div>
    </div>
  );
}

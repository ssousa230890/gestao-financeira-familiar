import { useEffect, useState } from 'react';
import { api, fmtBRL, fmtDate } from '../api.js';

const MONTHS = [
  { value: '2026-10', label: 'Outubro/2026' },
  { value: '2026-11', label: 'Novembro/2026' },
  { value: '2026-12', label: 'Dezembro/2026' },
];

export default function Transactions() {
  const [txs, setTxs] = useState([]);
  const [cats, setCats] = useState([]);
  const [members, setMembers] = useState([]);
  const [month, setMonth] = useState('2026-12');
  const [typeFilter, setTypeFilter] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ type: 'despesa', description: '', amount: '', date: '2026-12-06', categoryId: '', memberId: '' });

  async function load() {
    const q = new URLSearchParams({ month });
    if (typeFilter) q.set('type', typeFilter);
    setTxs(await api('/transactions?' + q.toString()));
  }

  useEffect(() => {
    api('/categories').then(setCats);
    api('/members').then(setMembers);
  }, []);

  useEffect(() => { load().catch((e) => setError(e.message)); }, [month, typeFilter]);

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/transactions', { method: 'POST', body: JSON.stringify({ ...form, amount: Number(form.amount) }) });
      setForm({ ...form, description: '', amount: '' });
      await load();
    } catch (err) { setError(err.message); }
  }

  async function remove(id) {
    await api('/transactions/' + id, { method: 'DELETE' });
    await load();
  }

  const income = txs.filter((t) => t.type === 'receita').reduce((s, t) => s + Number(t.amount), 0);
  const expense = txs.filter((t) => t.type === 'despesa').reduce((s, t) => s + Number(t.amount), 0);
  const catsForType = cats.filter((c) => c.type === form.type);

  return (
    <div>
      <h2>Transações</h2>
      <p className="subtitle">Receitas e despesas da família. Receitas no mês: <strong style={{ color: '#059669' }}>{fmtBRL(income)}</strong> · Despesas: <strong style={{ color: '#dc2626' }}>{fmtBRL(expense)}</strong></p>
      {error && <div className="error">{error}</div>}

      <div className="card" style={{ marginBottom: 18 }}>
        <h3>Nova transação</h3>
        <form onSubmit={add} className="form">
          <div>
            <label>Tipo</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, categoryId: '' })}>
              <option value="despesa">Despesa</option>
              <option value="receita">Receita</option>
            </select>
          </div>
          <div>
            <label>Descrição</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Ex.: Supermercado" required />
          </div>
          <div>
            <label>Valor (R$)</label>
            <input type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          </div>
          <div>
            <label>Data</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div>
            <label>Categoria</label>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Selecione…</option>
              {catsForType.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label>Membro</label>
            <select value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} required>
              <option value="">Selecione…</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
            </select>
          </div>
        </form>
        <button className="btn" onClick={add}>Adicionar transação</button>
      </div>

      <div className="filters">
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">Todos os tipos</option>
          <option value="receita">Receitas</option>
          <option value="despesa">Despesas</option>
        </select>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Membro</th><th>Tipo</th><th>Valor</th><th></th></tr></thead>
          <tbody>
            {txs.map((t) => (
              <tr key={t.id}>
                <td>{fmtDate(t.date)}</td>
                <td>{t.description}</td>
                <td>{t.Category?.icon} {t.Category?.name}</td>
                <td>{t.Member?.name}</td>
                <td><span className={'tag ' + (t.type === 'receita' ? 'income' : 'expense')}>{t.type}</span></td>
                <td style={{ color: t.type === 'receita' ? '#059669' : '#dc2626', fontWeight: 600 }}>{fmtBRL(t.amount)}</td>
                <td><button className="btn ghost small" onClick={() => remove(t.id)}>Excluir</button></td>
              </tr>
            ))}
            {txs.length === 0 && <tr><td colSpan="7">Nenhuma transação neste filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

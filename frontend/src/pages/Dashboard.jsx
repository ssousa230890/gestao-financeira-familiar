import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api, fmtBRL, fmtDate } from '../api.js';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard?month=2026-12').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p>Carregando painel…</p>;

  return (
    <div>
      <h2>Painel — Dezembro de 2026</h2>
      <p className="subtitle">Resumo financeiro da família neste mês.</p>

      <div className="cards">
        <div className="card">
          <div className="label">Saldo do mês</div>
          <div className="value" style={{ color: data.balance >= 0 ? '#059669' : '#dc2626' }}>{fmtBRL(data.balance)}</div>
        </div>
        <div className="card">
          <div className="label">Receitas</div>
          <div className="value green">{fmtBRL(data.income)}</div>
        </div>
        <div className="card">
          <div className="label">Despesas</div>
          <div className="value red">{fmtBRL(data.expense)}</div>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h3>Evolução mensal</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.evolution}>
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmtBRL(v)} />
              <Legend />
              <Bar dataKey="receitas" name="Receitas" fill="#059669" />
              <Bar dataKey="despesas" name="Despesas" fill="#dc2626" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3>Gastos por categoria</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={data.byCategory} dataKey="total" nameKey="name" outerRadius={85} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {data.byCategory.map((c) => <Cell key={c.name} fill={c.color} />)}
              </Pie>
              <Tooltip formatter={(v) => fmtBRL(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h3>Orçamentos do mês</h3>
          {data.budgets.map((b) => {
            const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
            return (
              <div className="bar-row" key={b.id}>
                <div className="top"><span>{b.category}</span><span>{fmtBRL(b.spent)} de {fmtBRL(b.limit)} ({pct}%)</span></div>
                <div className="bar"><div style={{ width: pct + '%', background: pct > 90 ? '#dc2626' : '#059669' }} /></div>
              </div>
            );
          })}
        </div>
        <div className="card">
          <h3>Metas de poupança</h3>
          {data.goals.map((g) => {
            const pct = Math.min(100, Math.round((Number(g.current) / Number(g.target)) * 100));
            return (
              <div className="bar-row" key={g.id}>
                <div className="top"><span>{g.name}</span><span>{fmtBRL(g.current)} de {fmtBRL(g.target)} ({pct}%)</span></div>
                <div className="bar"><div style={{ width: pct + '%', background: '#2563eb' }} /></div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3>Transações recentes</h3>
        <table>
          <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Membro</th><th>Tipo</th><th>Valor</th></tr></thead>
          <tbody>
            {data.recent.map((t) => (
              <tr key={t.id}>
                <td>{fmtDate(t.date)}</td>
                <td>{t.description}</td>
                <td>{t.Category?.name}</td>
                <td>{t.Member?.name}</td>
                <td><span className={'tag ' + (t.type === 'receita' ? 'income' : 'expense')}>{t.type}</span></td>
                <td style={{ color: t.type === 'receita' ? '#059669' : '#dc2626', fontWeight: 600 }}>
                  {t.type === 'receita' ? '+' : '−'} {fmtBRL(t.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

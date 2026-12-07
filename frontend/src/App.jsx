import { useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import Budgets from './pages/Budgets.jsx';

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gff_user')); } catch { return null; }
  });
  const [page, setPage] = useState('dashboard');

  function logout() {
    localStorage.removeItem('gff_token');
    localStorage.removeItem('gff_user');
    setUser(null);
  }

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Gestão Financeira <span>Familiar</span></h1>
        <p>Receitas, despesas, orçamentos e metas da família.</p>
        <button className={'navbtn' + (page === 'dashboard' ? ' active' : '')} onClick={() => setPage('dashboard')}>📊 Painel</button>
        <button className={'navbtn' + (page === 'transactions' ? ' active' : '')} onClick={() => setPage('transactions')}>💳 Transações</button>
        <button className={'navbtn' + (page === 'budgets' ? ' active' : '')} onClick={() => setPage('budgets')}>🎯 Orçamentos e metas</button>
        <div className="user">👤 {user.name}<br />{user.email}</div>
        <button className="logout" onClick={logout}>Sair</button>
      </aside>
      <main className="main">
        {page === 'dashboard' && <Dashboard />}
        {page === 'transactions' && <Transactions />}
        {page === 'budgets' && <Budgets />}
      </main>
    </div>
  );
}

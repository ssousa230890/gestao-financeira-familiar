import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('familia@demo.com');
  const [password, setPassword] = useState('demo');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('gff_token', data.token);
      localStorage.setItem('gff_user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <h1>Gestão Financeira <span>Familiar</span></h1>
        <p>Organize as receitas, despesas, orçamentos e metas da sua família em um só lugar.</p>
        {error && <div className="error">{error}</div>}
        <div className="field">
          <label>E-mail</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Senha</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button className="btn" type="submit" style={{ width: '100%' }}>Entrar</button>
        <div className="demo">
          <strong>Conta de demonstração</strong><br />
          E-mail: familia@demo.com<br />
          Senha: demo
        </div>
      </form>
    </div>
  );
}

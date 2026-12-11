import React, { useState } from 'react';
import { useAuth } from '../lib/auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('ada@northwind.studio');
  const [password, setPassword] = useState('northwind');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { await login(email, password); }
    catch (err) { setError(err.message.replace('Not authenticated', 'Invalid email or password')); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-logo">T</div>
        <div className="auth-title">Trellis</div>
        <div className="auth-sub">Sign in to Northwind Studio</div>
        <div className="field">
          <label>Email</label>
          <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        {error && <div className="small" style={{ color: 'var(--red)', marginBottom: 10 }}>{error}</div>}
        <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <div className="small muted mt-3" style={{ textAlign: 'center' }}>
          Demo workspace · ada@northwind.studio · password <b>northwind</b>
        </div>
      </form>
    </div>
  );
}

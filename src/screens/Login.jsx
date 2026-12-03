import { useState } from 'react';
import { api } from '../api.js';
import { Mountains, Branch, Petals } from '../components/Ink.jsx';
import { Duet } from '../components/Persona.jsx';

const HELLO = [
  { who: 'goat', text: 'I’m Guru Goat. I’ll teach you — gently, step by step.' },
  { who: 'fox', text: 'And I’m Vex. I ask the questions. You fail them. Prove me wrong, babe.' },
];

export default function Login({ onAuth, onBack }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const out = await api(mode === 'login' ? 'login' : 'register', { method: 'POST', body: f });
      onAuth(out.token, out.user);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  const demo = async () => {
    setErr(''); setBusy(true);
    try { const out = await api('demo', { method: 'POST' }); onAuth(out.token, out.user); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <div className="screen">
      <Petals count={10} />
      {onBack && <button className="link" onClick={onBack} style={{ position: 'absolute', left: 16, top: 14, zIndex: 3 }}>← Pluto home</button>}
      <Branch width={200} style={{ position: 'absolute', right: -14, top: 8, opacity: .9 }} />
      <Mountains height={200} style={{ position: 'absolute', left: 0, top: 140, opacity: .55 }} />
      <div style={{ position: 'relative', zIndex: 2, paddingTop: 34 }}><Duet lines={HELLO} size={150} loop /></div>

      <form className="auth" onSubmit={submit} style={{ position: 'relative', margin: '8px 26px 0', zIndex: 2, display: 'grid', gap: 11 }}>
        <h1 className="display" style={{ fontSize: 38, textAlign: 'center' }}>{mode === 'login' ? 'Welcome back' : 'Begin your path'}</h1>
        {mode === 'register' && <input placeholder="Your name" value={f.name} onChange={set('name')} autoComplete="name" />}
        <input placeholder="Username" value={f.username} onChange={set('username')} autoComplete="username" autoCapitalize="none" />
        <input placeholder="Password" type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        <div className="err">{err}</div>
        <button className="btn red" disabled={busy || !f.username || !f.password}>{busy ? '…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        <button type="button" className="btn ghost-btn" disabled={busy} onClick={demo}>Try the demo · no sign-up</button>
        <button type="button" className="link" style={{ justifySelf: 'center', padding: 6 }} onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
          {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
        </button>
      </form>
      <p className="eyebrow" style={{ position: 'absolute', bottom: 14, left: 0, right: 0, textAlign: 'center' }}>Pluto · Build 10 · Santosh Kamal</p>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import AuthShell, { Field, GoldBtn, inputCls } from '../components/AuthShell';
export default function ForgotPassword() {
  const [email, setEmail] = useState(''), [done, setDone] = useState(false), [busy, setBusy] = useState(false), [toast, setToast] = useState('');
  const submit = async e => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setToast('Enter a valid email address'); setBusy(true); try { await api.post('/auth/forgot', { email }); setDone(true); } catch { setToast('Could not send the email. Is the server running?'); } finally { setBusy(false); } };
  return (
    <AuthShell withPhoto toast={toast}>
      <h1 className="text-3xl font-bold md:text-4xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Forgot Password?</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-white/70">We'll email you a link to reset it</p>
      {done ? <div className="mt-8 rounded-2xl bg-gold/15 p-5 text-sm leading-relaxed">If <b>{email}</b> is registered, a reset link is on its way. It works for 1 hour.</div> :
        <form onSubmit={submit} className="mt-7 space-y-4" noValidate><Field label="Email Address"><input className={inputCls()} type="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} /></Field><GoldBtn busy={busy}>Send reset link</GoldBtn></form>}
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-white/70"><Link to="/login" className="font-bold text-bronze hover:underline dark:text-gold">← Back to Sign In</Link></p>
    </AuthShell>
  );
}

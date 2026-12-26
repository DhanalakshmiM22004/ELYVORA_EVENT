import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell, { Field, GoldBtn, Eye, inputCls } from '../components/AuthShell';
import SocialButtons from '../components/SocialButtons';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const { user, authenticate } = useAuth(), nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }), [show, setShow] = useState(false), [er, setEr] = useState({}), [busy, setBusy] = useState(false), [toast, setToast] = useState('');
  useEffect(() => { if (user) nav('/'); }, [user]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 5000); return () => clearTimeout(t); } }, [toast]);
  const submit = async e => {
    e.preventDefault(); const x = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) x.email = 'Enter a valid email address'; if (!f.password) x.password = 'Enter your password';
    setEr(x); if (Object.keys(x).length) return;
    setBusy(true); try { await authenticate('login', { email: f.email.trim(), password: f.password }); nav('/'); } catch (err) { setToast(err.response?.data?.message || 'Could not sign in. Is the server running?'); } finally { setBusy(false); }
  };
  return (
    <AuthShell withPhoto toast={toast}>
      <h1 className="text-3xl font-bold md:text-4xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Welcome Back</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-white/70">Continue your extraordinary journey</p>
      <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
        <Field label="Email Address" error={er.email}><input className={inputCls(er.email)} type="email" autoComplete="email" placeholder="Enter your email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password" error={er.password}><span className="relative block"><input className={`${inputCls(er.password)} pr-12`} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
          <button type="button" onClick={() => setShow(!show)} aria-label="Show password" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-bronze dark:text-white/60 dark:hover:text-gold"><Eye on={show} /></button></span></Field>
        <div className="text-right"><Link to="/forgot-password" className="text-xs font-semibold text-bronze hover:underline dark:text-gold">Forgot Password?</Link></div>
        <GoldBtn busy={busy}>Sign In</GoldBtn>
      </form>
      <SocialButtons onError={setToast} divider />
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-white/70">Don't have an account? <Link to="/register" className="font-bold text-bronze hover:underline dark:text-gold">Sign Up</Link></p>
    </AuthShell>
  );
}

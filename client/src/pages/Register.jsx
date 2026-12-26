import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell, { Field, GoldBtn, Eye, inputCls } from '../components/AuthShell';
import SocialButtons from '../components/SocialButtons';
import { useAuth } from '../context/AuthContext';
export default function Register() {
  const { user, authenticate } = useAuth(), nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', role: 'user', terms: false }), [show, setShow] = useState(false), [er, setEr] = useState({}), [busy, setBusy] = useState(false), [toast, setToast] = useState('');
  useEffect(() => { if (user) nav('/'); }, [user]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 5000); return () => clearTimeout(t); } }, [toast]);
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async e => {
    e.preventDefault(); const x = {};
    if (f.name.trim().length < 2) x.name = 'Enter your full name'; if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) x.email = 'Enter a valid email address';
    if (f.password.length < 8 || !/\d/.test(f.password) || !/[A-Za-z]/.test(f.password)) x.password = 'At least 8 characters with a letter and a number';
    if (f.confirm !== f.password) x.confirm = 'Passwords do not match'; if (!f.terms) x.terms = 'Please accept the Terms & Privacy Policy';
    setEr(x); if (Object.keys(x).length) return setToast('Please fix the highlighted fields.');
    setBusy(true); try { await authenticate('register', { name: f.name.trim(), email: f.email.trim(), password: f.password, role: f.role }); nav('/'); } catch (err) { setToast(err.response?.data?.message || 'Could not create account. Is the server running?'); } finally { setBusy(false); }
  };
  const eye = <button type="button" onClick={() => setShow(!show)} aria-label="Show password" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-bronze dark:text-white/60 dark:hover:text-gold"><Eye on={show} /></button>;
  return (
    <AuthShell toast={toast}>
      <h1 className="text-3xl font-bold md:text-4xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Create Account</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-white/70">Join ELYVORA today</p>
      <form onSubmit={submit} className="mt-6 space-y-3.5" noValidate>
        <Field label="Full Name" error={er.name}><input className={inputCls(er.name)} autoComplete="name" placeholder="Enter your name" value={f.name} onChange={set('name')} /></Field>
        <Field label="Email Address" error={er.email}><input className={inputCls(er.email)} type="email" autoComplete="email" placeholder="Enter your email" value={f.email} onChange={set('email')} /></Field>
        <Field label="Password" error={er.password}><span className="relative block"><input className={`${inputCls(er.password)} pr-12`} type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Create password" value={f.password} onChange={set('password')} />{eye}</span></Field>
        <Field label="Confirm Password" error={er.confirm}><span className="relative block"><input className={`${inputCls(er.confirm)} pr-12`} type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Confirm password" value={f.confirm} onChange={set('confirm')} /></span></Field>
        <div className="flex gap-2 text-xs">{[['user', 'Attendee'], ['organizer', 'Organizer']].map(([k, l]) => <button type="button" key={k} onClick={() => setF({ ...f, role: k })} className={`flex-1 rounded-full border py-2 font-semibold transition ${f.role === k ? 'border-gold bg-gold/20 text-bronze dark:text-gold' : 'border-[#e6e1d8] text-slate-500 dark:border-white/15 dark:text-white/60'}`}>{l}</button>)}</div>
        <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-white/70"><input type="checkbox" className="mt-0.5 accent-[#D4A373]" checked={f.terms} onChange={set('terms')} /><span>I agree to <Link to="/terms" className="font-semibold text-bronze hover:underline dark:text-gold">Terms</Link> &amp; <Link to="/privacy" className="font-semibold text-bronze hover:underline dark:text-gold">Privacy Policy</Link>{er.terms && <span className="block text-red-500">{er.terms}</span>}</span></label>
        <GoldBtn busy={busy}>Create Account</GoldBtn>
      </form>
      <SocialButtons onError={setToast} divider />
      <p className="mt-5 text-center text-sm text-slate-600 dark:text-white/70">Already have an account? <Link to="/login" className="font-bold text-bronze hover:underline dark:text-gold">Login</Link></p>
    </AuthShell>
  );
}

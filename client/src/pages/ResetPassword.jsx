import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell, { Field, GoldBtn, Eye, inputCls } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
export default function ResetPassword() {
  const [sp] = useSearchParams(), { authenticate } = useAuth(), nav = useNavigate();
  const [p, setP] = useState(''), [c, setC] = useState(''), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [toast, setToast] = useState('');
  const submit = async e => {
    e.preventDefault();
    if (p.length < 8 || !/\d/.test(p) || !/[A-Za-z]/.test(p)) return setToast('Password needs 8+ characters with a letter and a number'); if (p !== c) return setToast('Passwords do not match');
    setBusy(true); try { await authenticate('reset', { token: sp.get('token'), password: p }); nav('/'); } catch (x) { setToast(x.response?.data?.message || 'Could not reset password'); } finally { setBusy(false); }
  };
  return (
    <AuthShell toast={toast}>
      <h1 className="text-3xl font-bold md:text-4xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>New Password</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-white/70">Choose a strong password for your account</p>
      <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
        <Field label="New Password"><span className="relative block"><input className={`${inputCls()} pr-12`} type={show ? 'text' : 'password'} placeholder="Create password" value={p} onChange={e => setP(e.target.value)} /><button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-white/60"><Eye on={show} /></button></span></Field>
        <Field label="Confirm Password"><input className={inputCls()} type={show ? 'text' : 'password'} placeholder="Confirm password" value={c} onChange={e => setC(e.target.value)} /></Field>
        <GoldBtn busy={busy}>Reset password</GoldBtn></form>
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-white/70"><Link to="/login" className="font-bold text-bronze hover:underline dark:text-gold">← Back to Sign In</Link></p>
    </AuthShell>
  );
}

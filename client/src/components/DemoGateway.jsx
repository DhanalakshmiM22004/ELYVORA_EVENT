import { useEffect, useState } from 'react';
const inr = n => '₹' + n.toLocaleString('en-IN');
const luhn = n => { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return n.length >= 13 && s % 10 === 0; };
const brandOf = n => /^4/.test(n) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^(60|65|81|82|508)/.test(n) ? 'RuPay' : /^3[47]/.test(n) ? 'Amex' : '';
const APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Other UPI app'];
const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Canara Bank', 'Bank of Baroda', 'Punjab National Bank', 'IndusInd Bank', 'Yes Bank'];
const WALLETS = ['Paytm Wallet', 'PhonePe Wallet', 'Amazon Pay', 'Mobikwik', 'Freecharge', 'Ola Money'];
const emi = (amt, m) => Math.ceil(amt * (1 + 0.14 * m / 12) / m);   // demo: 14% p.a.
const Pill = ({ on, children, ...p }) => <button type="button" {...p} className={`rounded-2xl border px-4 py-2.5 text-left text-sm ${on ? 'border-gold bg-gold/15 font-semibold' : 'border-black/10 dark:border-white/15'}`}>{children}</button>;
// Test-mode gateway: shows the same steps a real gateway shows for each payment method
export default function DemoGateway({ method, amount, onApprove, onDecline, onBack, getQR }) {
  const [step, setStep] = useState('form'), [err, setErr] = useState(''), [app, setApp] = useState('Google Pay'), [vpa, setVpa] = useState(''), [bank, setBank] = useState(''), [wallet, setWallet] = useState(''), [otp, setOtp] = useState(''), [tenure, setTenure] = useState(6);
  const [mode, setMode] = useState('qr'), [qr, setQr] = useState(''), [left, setLeft] = useState(300), [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (method !== 'upi' || mode !== 'qr' || step !== 'form') return;
    setQr(''); setLeft(300); setErr(''); let ok = true;
    getQR().then(q => ok && setQr(q)).catch(() => ok && setErr('Could not create the QR code. Try the UPI ID option.'));
    const t = setInterval(() => setLeft(l => l - 1), 1000); return () => { ok = false; clearInterval(t); };
  }, [method, mode, step, nonce]);
  const [c, setC] = useState({ num: '', exp: '', cvv: '', name: '' }), [bk, setBk] = useState({ id: '', pw: '' });
  const digits = c.num.replace(/\s/g, ''), isCard = ['card', 'emi'].includes(method), brand = brandOf(digits);
  const detail = method === 'upi' ? `${app} · ${vpa}` : isCard ? `${method === 'emi' ? tenure + 'm EMI · ' : ''}${brand || 'Card'} •••• ${digits.slice(-4)}` : method === 'netbanking' ? bank : wallet;
  const go = fn => e => { e.preventDefault(); setErr(''); fn(); };
  const form = {
    upi: go(() => { if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(vpa)) return setErr('Enter a valid UPI ID, e.g. name@okaxis'); setStep('auth'); }),
    card: go(() => {
      if (!luhn(digits)) return setErr('Enter a valid card number (test: 4111 1111 1111 1111)');
      const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(c.exp); if (!m || new Date(2000 + +m[2], +m[1]) < new Date()) return setErr('Enter a valid expiry date (MM/YY)');
      if (!/^\d{3,4}$/.test(c.cvv)) return setErr('Enter the 3-digit CVV'); if (c.name.trim().length < 2) return setErr('Enter the name on the card');
      if (digits === '4000000000000002') return onDecline('Card declined by the issuing bank.'); setStep('auth');
    }),
    bank: go(() => bank ? setStep('auth') : setErr('Select your bank')),
    wallet: go(() => wallet ? setStep('auth') : setErr('Select a wallet'))
  };
  const title = { upi: 'UPI', card: 'Card', netbanking: 'Net Banking', wallet: 'Wallet', emi: 'EMI' }[method];
  let body;
  if (step === 'form') body = method === 'upi' ? (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-black/5 p-1 dark:bg-white/5">{[['qr', 'Scan QR code'], ['id', 'Enter UPI ID']].map(([k, l]) => <button type="button" key={k} onClick={() => setMode(k)} className={`rounded-xl py-2 text-sm font-medium ${mode === k ? 'bg-gold text-ink' : ''}`}>{l}</button>)}</div>
      {mode === 'qr' ? (
        <div className="space-y-3 text-center">
          <p className="text-sm font-medium">No UPI ID? Scan &amp; pay with any UPI app</p>
          {left <= 0 ? <div className="mx-auto flex h-56 w-56 flex-col items-center justify-center rounded-2xl bg-black/5 text-sm dark:bg-white/5">QR code expired<button className="mt-2 underline" onClick={() => setNonce(nonce + 1)}>Generate new QR</button></div>
            : qr ? <img src={qr} alt="UPI QR code" className="mx-auto h-56 w-56 rounded-2xl bg-white p-2" /> : <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-2xl bg-black/5 dark:bg-white/5"><div className="h-8 w-8 animate-spin rounded-full border-4 border-gold border-t-transparent" /></div>}
          <p className="text-xs text-slate-600 dark:text-mute">Open <b>Google Pay · PhonePe · Paytm · BHIM</b> → Scan &amp; Pay → scan this code → pay <b>{inr(amount)}</b></p>
          {left > 0 && <p className="text-xs">Code expires in <b>{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</b></p>}
          <button className="btn w-full" disabled={!qr || left <= 0} onClick={() => onApprove('UPI QR scan')}>I've completed the payment (test mode)</button>
          <p className="text-[11px] text-slate-500">Test mode QR uses a demo merchant ID, so real apps will not accept it. With Razorpay connected, the checkout shows a live QR and confirms automatically.</p>
        </div>
      ) : (
        <form onSubmit={form.upi} className="space-y-4"><p className="text-sm font-medium">Choose your UPI app</p><div className="grid grid-cols-2 gap-2">{APPS.map(a => <Pill key={a} on={app === a} onClick={() => setApp(a)}>{a}</Pill>)}</div>
          <input className="inp" placeholder="Enter UPI ID (e.g. name@okaxis)" value={vpa} onChange={e => setVpa(e.target.value.trim())} /><p className="text-xs text-slate-500">Test: any valid UPI ID succeeds · <b>fail@upi</b> is declined</p>
          <button className="btn w-full">Verify &amp; pay {inr(amount)}</button></form>)}
    </div>
  ) : isCard ? (
    <form onSubmit={form.card} className="space-y-3">
      <div className="relative"><input className="inp" inputMode="numeric" placeholder="Card number" maxLength={19} value={c.num} onChange={e => setC({ ...c, num: e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim() })} />{brand && <span className="absolute right-4 top-3 text-xs font-bold text-gold">{brand}</span>}</div>
      <div className="grid grid-cols-2 gap-3"><input className="inp" placeholder="MM/YY" maxLength={5} value={c.exp} onChange={e => setC({ ...c, exp: e.target.value.replace(/[^\d]/g, '').replace(/^(\d{2})(\d)/, '$1/$2').slice(0, 5) })} /><input className="inp" type="password" inputMode="numeric" placeholder="CVV" maxLength={4} value={c.cvv} onChange={e => setC({ ...c, cvv: e.target.value.replace(/\D/g, '') })} /></div>
      <input className="inp" placeholder="Name on card" value={c.name} onChange={e => setC({ ...c, name: e.target.value })} />
      {method === 'emi' && <><p className="text-sm font-medium">Choose EMI tenure</p><div className="grid grid-cols-2 gap-2">{[3, 6, 9, 12].map(m => <Pill key={m} on={tenure === m} onClick={() => setTenure(m)}>{m} months<br /><span className="text-xs font-normal">{inr(emi(amount, m))}/month</span></Pill>)}</div><p className="text-[11px] text-slate-500">Demo interest 14% p.a. Real EMI offers depend on your card and bank.</p></>}
      <p className="text-xs text-slate-500">Test card: <b>4111 1111 1111 1111</b>, any future expiry, any CVV · <b>4000 0000 0000 0002</b> is declined</p>
      <button className="btn w-full">{method === 'emi' ? `Pay ${inr(emi(amount, tenure))} × ${tenure}` : `Pay ${inr(amount)}`}</button></form>
  ) : method === 'netbanking' ? (
    <form onSubmit={form.bank} className="space-y-3"><p className="text-sm font-medium">Select your bank</p><div className="grid grid-cols-2 gap-2">{BANKS.map(b => <Pill key={b} on={bank === b} onClick={() => setBank(b)}>{b}</Pill>)}</div><button className="btn w-full">Continue to {bank || 'bank'}</button></form>
  ) : (
    <form onSubmit={form.wallet} className="space-y-3"><p className="text-sm font-medium">Select a wallet</p><div className="grid grid-cols-2 gap-2">{WALLETS.map(w => <Pill key={w} on={wallet === w} onClick={() => setWallet(w)}>{w}</Pill>)}</div><button className="btn w-full">Continue</button></form>
  );
  else body = method === 'upi' ? (
    <div className="space-y-4 text-center"><div className="mx-auto h-14 w-14 animate-pulse rounded-full bg-gold/30" /><p className="font-semibold">Payment request sent to {app}</p><p className="text-sm text-slate-600 dark:text-mute">Open <b>{app}</b> on your phone for <b>{vpa}</b> and approve {inr(amount)}.</p>
      <button className="btn w-full" onClick={() => vpa.toLowerCase().startsWith('fail@') ? onDecline('Request declined in UPI app.') : onApprove(detail)}>I approved it in my app</button><button className="w-full text-sm text-red-500 underline" onClick={() => onDecline('Request declined in UPI app.')}>Decline / cancel</button></div>
  ) : isCard ? (
    <form onSubmit={go(() => otp === '123456' ? onApprove(detail) : setErr('Incorrect OTP. Test OTP is 123456'))} className="space-y-4"><p className="font-semibold">Verify with OTP</p><p className="text-sm text-slate-600 dark:text-mute">Your bank sent a 6-digit OTP to your registered mobile for {inr(amount)}. <b>Test OTP: 123456</b></p>
      <input className="inp text-center tracking-[.5em]" inputMode="numeric" maxLength={6} placeholder="••••••" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} /><button className="btn w-full">Submit OTP</button></form>
  ) : method === 'netbanking' ? (
    <form onSubmit={go(() => bk.id && bk.pw ? onApprove(detail) : setErr('Enter your bank User ID and password'))} className="space-y-3"><p className="rounded-xl bg-blue-500/10 p-3 text-sm font-semibold">{bank} — secure login</p>
      <input className="inp" placeholder="User ID / Customer ID" value={bk.id} onChange={e => setBk({ ...bk, id: e.target.value })} /><input className="inp" type="password" placeholder="Password" value={bk.pw} onChange={e => setBk({ ...bk, pw: e.target.value })} /><p className="text-xs text-slate-500">Test mode: any User ID and password work.</p><button className="btn w-full">Login &amp; pay {inr(amount)}</button></form>
  ) : (
    <div className="space-y-4 text-center"><p className="font-semibold">{wallet}</p><p className="text-sm text-slate-600 dark:text-mute">Pay <b>{inr(amount)}</b> from your {wallet} balance.</p><button className="btn w-full" onClick={() => onApprove(detail)}>Confirm payment</button><button className="w-full text-sm text-red-500 underline" onClick={() => onDecline('Wallet payment cancelled.')}>Cancel</button></div>
  );
  return (
    <div><div className="mb-4 flex items-center justify-between rounded-2xl bg-ink px-4 py-3 text-white"><div><b className="text-gold">ELYVORA Pay</b> <span className="text-xs text-mute">· {title} · test mode</span></div><b>{inr(amount)}</b></div>
      {body}{err && <p className="mt-3 text-sm text-red-500">{err}</p>}
      <button onClick={() => step === 'auth' ? (setStep('form'), setErr('')) : onBack()} className="mt-4 w-full text-xs text-slate-500 underline">← {step === 'auth' ? 'Back' : 'Choose another method'}</button></div>
  );
}

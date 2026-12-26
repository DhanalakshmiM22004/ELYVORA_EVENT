import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import DemoGateway from './DemoGateway';
import Ticket, { eventDate } from './Ticket';
import { gcal, loadRzp } from '../lib';
const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
const GOLD = 'rounded-xl bg-gradient-to-r from-[#eebf8c] to-[#c9945a] px-7 py-3.5 text-sm font-bold text-ink transition hover:brightness-105 disabled:opacity-50';
const METHODS = [
  { id: 'upi', name: 'UPI', sub: 'Google Pay, PhonePe, Paytm & more', icon: 'M7 3l10 9-10 9M12 3l8 9-8 9' },
  { id: 'card', name: 'Cards', sub: 'Visa, Mastercard, RuPay (debit & credit)', icon: 'M2 6h20v12H2zM2 10h20M6 15h4' },
  { id: 'netbanking', name: 'Net Banking', sub: 'All Indian banks', icon: 'M3 10l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18' },
  { id: 'wallet', name: 'Wallets', sub: 'Supported digital wallets', icon: 'M3 7h16v12H3zM3 7l13-3v3M15 13h4' },
  { id: 'emi', name: 'EMI', sub: 'Easy monthly instalments', icon: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M8 15h8' }];
const inr = n => '₹' + n.toLocaleString('en-IN');
const NAMES = { General: 'General Access', VIP: 'VIP Pass', Premium: 'Premium Pass' };
const STEPS = ['Tickets', 'Details', 'Payment', 'Confirmation'];

export default function PaymentModal({ event, items, attendee, setAttendee, guests, setGuests, onClose }) {
  const quantity = items.reduce((n, i) => n + i.quantity, 0);
  const [q, setQ] = useState(null), [qerr, setQerr] = useState(''), [cfg, setCfg] = useState({}), [m, setM] = useState('upi'), [step, setStep] = useState('details'), [order, setOrder] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [errs, setErrs] = useState({}), [booking, setBooking] = useState(null);
  const body = { eventId: event._id, items, attendee: attendee.name.trim(), email: attendee.email.trim(), phone: attendee.phone.trim(), guests: guests.map(g => g.trim()) };
  const loadQuote = () => { setQerr(''); setQ(null); api.post('/payments/quote', body, { timeout: 15000 }).then(r => setQ(r.data)).catch(x => setQerr(x.response?.data?.message || 'Could not load the price. Check that the server is running, then retry.')); };
  useEffect(() => { loadQuote(); api.get('/payments/config').then(r => setCfg(r.data)).catch(() => {}); }, []);
  const sel = METHODS.find(x => x.id === m), emiOff = q && q.total < 1000;
  const done = b => { setBooking(b || null); setStep('success'); };
  const fail = x => { setErr(x.response?.data?.message || 'Payment failed'); setStep('method'); };

  const toPayment = ev => {
    ev.preventDefault();
    const er = {};
    if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(body.attendee)) er.name = "Enter the attendee's full name (letters only)";
    if (!/^\S+@\S+\.\S+$/.test(body.email)) er.email = 'Enter a valid email — your ticket is sent here';
    if (!/^[6-9]\d{9}$/.test(body.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    body.guests.forEach((g, i) => { if (g.length < 2) er['g' + i] = `Enter the name of guest ${i + 2}`; });
    setErrs(er);
    if (!Object.keys(er).length) setStep('method');
  };
  const finish = async extra => {       // demo gateway finished -> server verifies & books
    setStep('processing'); await new Promise(r => setTimeout(r, 1500));
    try { const { data } = await api.post('/payments/verify', { orderId: order.orderId, ...extra }); done(data); } catch (x) { fail(x); }
  };
  const finishLive = async extra => { setStep('processing'); try { const { data } = await api.post('/payments/verify', extra); done(data); } catch (x) { fail(x); } };
  const pay = async () => {
    setBusy(true); setErr('');
    try {
      const { data: o } = await api.post('/payments/order', body);
      if (o.free) return done(o.booking);
      if (o.demo) { setOrder(o); setStep('gateway'); return; }
      await loadRzp();
      const rz = new window.Razorpay({ key: o.keyId, amount: o.amount * 100, currency: 'INR', order_id: o.orderId, name: 'ELYVORA', description: `${event.title} · ${quantity} ticket${quantity > 1 ? 's' : ''}`,
        prefill: { name: body.attendee, email: body.email, contact: body.phone, method: m }, theme: { color: '#D4A373' },
        handler: r => finishLive({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
        modal: { ondismiss: () => { setBusy(false); api.post('/payments/failed', { orderId: o.orderId, reason: 'Checkout closed' }).catch(() => {}); } } });
      rz.on('payment.failed', r => { setErr(r.error?.description || 'Payment failed'); api.post('/payments/failed', { orderId: o.orderId, reason: r.error?.description }).catch(() => {}); });
      rz.open();
    } catch (x) { setErr(x.response?.data?.message || x.message || 'Could not start payment'); } finally { setBusy(false); }
  };

  const field = (key, props, value, onChange) => (
    <div key={key}><input {...props} aria-label={props.placeholder} className={`inp ${errs[key] ? '!border-red-500' : ''}`} value={value} onChange={x => onChange(x.target.value)} />{errs[key] && <p className="mt-1 text-xs text-red-600">{errs[key]}</p>}</div>);
  const at = step === 'details' ? 1 : step === 'success' || step === 'ticket' ? 3 : 2;
  const finished = at === 3;

  return (
    <div role="dialog" aria-modal="true" aria-label="Checkout" className="fixed inset-0 z-[100] bg-[#070b14]">
      <img src={event.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070b14]/65 via-[#070b14]/75 to-[#070b14]/90" />
      <div className="relative h-full overflow-auto p-4">
      <div className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center py-6">
        <div className="mb-3 flex w-full justify-end text-white">
          {step !== 'processing' && <button onClick={onClose} aria-label="Close checkout" className="text-3xl leading-none text-white/90 hover:text-gold">×</button>}
        </div>
        <div className="mb-4 w-full rounded-3xl bg-[#fbf3e6] px-4 py-5 text-navy shadow-2xl">
          <h2 className="text-center text-2xl font-semibold" style={SERIF}>{q && !q.total ? 'Secure Booking' : 'Secure Payment'}</h2>
          <ol className="mx-auto mt-4 flex max-w-xl">{STEPS.map((s, i) => { const done = i < at || finished, now = i === at && !finished; return (
            <li key={s} aria-current={now ? 'step' : undefined} className="relative flex-1 text-center">
              {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-[11px] h-0.5 w-full ${i <= at ? 'bg-bronze' : 'bg-black/15'}`} />}
              <span className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold ${done ? 'border-bronze bg-bronze text-white' : now ? 'border-navy bg-[#fbf3e6] ring-4 ring-gold/30' : 'border-black/20 bg-[#fbf3e6]'}`}>{done ? '✓' : now ? <span className="h-2.5 w-2.5 rounded-full bg-navy" /> : ''}</span>
              <span className={`mt-2 block text-[11px] sm:text-xs ${now || done ? 'font-semibold' : 'text-slate-500'}`}>{s}</span>
            </li>); })}</ol>
        </div>

        {step === 'success' && <div className="relative w-full overflow-hidden rounded-3xl border border-gold/40 bg-[#0b1026] px-6 py-12 text-center text-white" style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(212,163,115,.3), transparent 55%), radial-gradient(circle at 50% 120%, rgba(90,80,200,.4), transparent 60%)' }}>
          <svg aria-hidden="true" viewBox="0 0 600 300" className="pointer-events-none absolute inset-x-0 top-0 h-72 w-full" fill="none" stroke="#eebf8c" strokeWidth="3" strokeLinecap="round">
            <path d="M80 90q20 5 10 22t14 22M480 70q-22 10-8 26t-16 24M80 230q16-8 24 6M500 215q14 12 30 2" />
            {[[150, 50], [430, 40], [65, 180], [540, 150], [150, 130], [450, 135]].map(([x, y]) => <path key={x} d={`M${x} ${y - 7}v14M${x - 7} ${y}h14`} strokeWidth="2" />)}
          </svg>
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-gold shadow-[0_0_40px_rgba(238,191,140,.5)]"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#eebf8c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg></div>
          <h2 role="status" className="relative mt-6 text-3xl font-semibold text-goldh sm:text-4xl" style={SERIF}>{q?.total ? 'Payment Successful!' : 'Booking Confirmed!'}</h2>
          <p className="relative mt-3 font-semibold">Your booking has been confirmed.</p>
          <p className="relative mt-3 text-sm text-white/80">A confirmation email for this booking goes to<br /><b className="text-white">{body.email}</b></p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            {booking && <button onClick={() => setStep('ticket')} className={GOLD}>View My Ticket</button>}
            <Link to="/bookings" className="rounded-xl border border-gold px-7 py-3.5 text-sm font-bold text-white transition hover:bg-gold/15">Go to My Bookings</Link>
          </div>
          <a href={gcal(event)} target="_blank" rel="noreferrer" className="relative mt-5 inline-block text-sm text-white/85 underline hover:text-goldh">Add to Calendar</a>
        </div>}

        {step === 'ticket' && <div className="w-full max-w-2xl"><Ticket b={booking} e={event} />
          <div className="mt-4 flex justify-center gap-6 text-sm text-white"><button onClick={() => setStep('success')} className="underline">← Back</button><Link to="/bookings" className="underline">Go to My Bookings</Link></div></div>}

        {!finished && <div className="lux-light grid w-full overflow-hidden rounded-3xl bg-[#fbf3e6] text-navy shadow-2xl md:grid-cols-[2fr_3fr]">
          <div className="border-b border-black/10 p-6 md:border-b-0 md:border-r">
            <h2 className="text-lg font-semibold" style={SERIF}>Order Summary</h2>
            <div className="mt-4 flex gap-3"><img src={event.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" /><div className="min-w-0 text-xs"><b className="block text-sm">{event.title}</b><p className="mt-1">{eventDate(event)} • {event.time}</p><p>{event.venue}, {event.city}</p></div></div>
            <div className="mt-4 space-y-2 border-t border-black/10 pt-4 text-sm">
              {items.map(i => <div key={i.ticketType} className="flex justify-between gap-3"><span>{event.price ? NAMES[i.ticketType] : 'Free Entry'}</span><span>× {i.quantity}</span></div>)}
              {q ? <>
                <div className="flex justify-between"><span>Tickets</span><span>{inr(q.subtotal)}</span></div>
                {q.fee > 0 && <div className="flex justify-between"><span>Booking Fee</span><span>{inr(q.fee)}</span></div>}
                {q.tax > 0 && <div className="flex justify-between"><span>Taxes</span><span>{inr(q.tax)}</span></div>}
                <div className="flex items-center justify-between border-t border-black/10 pt-3"><b>Total Amount</b><b className="text-2xl text-bronze">{inr(q.total)}</b></div>
              </> : qerr ? <p className="text-red-600">{qerr} <button onClick={loadQuote} className="underline">Retry</button></p> : <p>Calculating…</p>}
            </div>
            <p className="mt-5 rounded-xl bg-black/5 p-3 text-xs">{cfg.demo ? '🧪 Test mode — no real money moves.' : '🔒 Your payment is secured by Razorpay.'}</p>
          </div>

          <div className="p-6">
            {step === 'details' && <form noValidate onSubmit={toPayment} className="space-y-3">
              <h2 className="text-lg font-semibold" style={SERIF}>Attendee Details</h2>
              {field('name', { placeholder: 'Attendee full name' }, attendee.name, v => setAttendee({ ...attendee, name: v }))}
              {field('email', { placeholder: 'Email for e-ticket', type: 'email' }, attendee.email, v => setAttendee({ ...attendee, email: v }))}
              {field('phone', { placeholder: 'Mobile number (10 digits)', inputMode: 'numeric', maxLength: 10 }, attendee.phone, v => setAttendee({ ...attendee, phone: v.replace(/\D/g, '') }))}
              {guests.map((g, i) => field('g' + i, { placeholder: `Guest ${i + 2} full name` }, g, v => setGuests(guests.map((x, j) => j === i ? v : x))))}
              <button className={`${GOLD} w-full`}>Continue to Payment →</button>
            </form>}
            {step === 'processing' && <div className="py-16 text-center"><div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-gold border-t-transparent" /><p className="font-semibold">Confirming your payment…</p><p className="text-sm text-slate-600">Please don't close this window.</p></div>}
            {step === 'gateway' && <DemoGateway method={m} amount={q.total} getQR={() => api.post('/payments/qr', { orderId: order.orderId }).then(r => r.data.qr)} onBack={() => setStep('method')} onApprove={d => finish({ method: m, methodDetail: d })} onDecline={r => finish({ method: m, simulateFail: true, failReason: r })} />}
            {step === 'method' && <>
              <h2 className="text-lg font-semibold" style={SERIF}>{q?.total === 0 ? 'Confirm Your Booking' : 'Choose Payment Method'}</h2>
              {q?.total > 0 && <div className="mt-4 space-y-2">{METHODS.map(x => { const off = x.id === 'emi' && emiOff; return (
                <label key={x.id} className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 ${off ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'} ${m === x.id ? 'border-bronze !bg-[#fdebd0]' : 'border-black/10'}`}>
                  <input type="radio" name="pay-method" className="h-4 w-4 accent-[#3b2a14]" disabled={off} checked={m === x.id} onChange={() => setM(x.id)} />
                  <span className="min-w-0 flex-1"><b className="block text-sm">{x.name}</b><span className="text-xs text-slate-600">{off ? 'Available on orders of ₹1,000 or more' : x.sub}</span></span>
                  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9a5f24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={x.icon} /></svg>
                </label>); })}</div>}
              {err && <p role="alert" className="mt-3 text-sm text-red-600">{err}</p>}
              <div className="mt-5 flex items-center justify-between gap-3">
                <button onClick={() => { setErr(''); setStep('details'); }} className="text-sm font-semibold text-bronze">← Back</button>
                <button disabled={!q || busy} onClick={pay} className={GOLD}>{busy ? 'Starting…' : q?.total ? `Pay ${inr(q.total)} →` : 'Confirm free booking'}</button>
              </div>
              {q?.total > 0 && <p className="sr-only">Selected method: {sel.name}</p>}
            </>}
          </div>
        </div>}
      </div>
      </div>
    </div>
  );
}

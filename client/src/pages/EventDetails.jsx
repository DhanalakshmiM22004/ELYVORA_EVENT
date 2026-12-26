import MapEmbed from '../components/MapEmbed';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import EventMap from '../components/EventMap';
import Reviews from '../components/Reviews';
import LiveUpdates from '../components/LiveUpdates';
import WeatherCard from '../components/WeatherCard';
import PaymentModal from '../components/PaymentModal';
import Toast from '../components/Toast';
import NotFound from './NotFound';
import { catLabel } from '../catIcons';
import { eventDate } from '../components/Ticket';
import { gcal } from '../lib';
const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
const MULT = { General: 1, VIP: 1.8, Premium: 2.5 };
const TYPES = [['General', 'General Access', 'Access to all general areas'], ['VIP', 'VIP Pass', 'Premium seating + perks'], ['Premium', 'Premium Pass', 'Front row access + lounge']];
const I = { cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 14h2M12 14h2M16 14h.01M8 18h2M12 18h2', pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', tag: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01', share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13', heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' };
const Ic = ({ k, s = 20, fill = 'none' }) => <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={I[k]} /></svg>;
const Card = ({ children, className = '' }) => <div className={`rounded-2xl bg-white p-6 shadow-soft dark:bg-[#111a2c] md:p-8 ${className}`}>{children}</div>;
export default function EventDetails() {
  const { id } = useParams(), { user, toggleSave } = useAuth(), nav = useNavigate();
  const [e, setE] = useState(null), [missing, setMissing] = useState(false), [reviews, setReviews] = useState([]), [qty, setQty] = useState({ General: 0, VIP: 0, Premium: 0 }), [pay, setPay] = useState(false), [quote, setQuote] = useState(null), [toast, setToast] = useState(null);
  const [a, setA] = useState({ name: '', email: '', phone: '' }), [guests, setGuests] = useState([]);
  const total = Object.values(qty).reduce((n, v) => n + v, 0);
  const load = () => { api.get(`/events/${id}`).then(r => { setE(r.data); setMissing(false); }).catch(() => setMissing(true)); api.get(`/events/${id}/reviews`).then(r => setReviews(r.data)).catch(() => {}); };
  useEffect(() => { load(); setQty({ General: 0, VIP: 0, Premium: 0 }); }, [id]);
  useEffect(() => { if (user) setA(x => ({ ...x, name: x.name || user.name, email: x.email || user.email })); }, [user]);
  useEffect(() => { setGuests(g => Array.from({ length: Math.max(0, total - 1) }, (_, i) => g[i] || '')); }, [total]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 4500); return () => clearTimeout(t); } }, [toast]);
  useEffect(() => {
    setQuote(null);
    const items = Object.entries(qty).filter(([, n]) => n > 0).map(([ticketType, quantity]) => ({ ticketType, quantity }));
    if (!items.length) return;
    let live = true;
    api.post('/payments/quote', { eventId: id, items }).then(r => live && setQuote(r.data)).catch(() => {});
    return () => { live = false; };
  }, [qty, id]);
  if (missing) return <NotFound offset={false} message="The event you are looking for doesn't exist." />;
  if (!e) return <p className="py-40 text-center">Loading…</p>;
  const free = !e.price, types = free ? [['General', 'Free Entry', 'Reserve your place']] : TYPES, unit = k => Math.round(e.price * MULT[k]);
  const items = types.map(([k]) => ({ ticketType: k, quantity: qty[k] })).filter(i => i.quantity > 0), subtotal = items.reduce((n, i) => n + unit(i.ticketType) * i.quantity, 0);
  const cancelled = e.status === 'cancelled', saved = user?.saved?.includes(e._id), inr = n => '₹' + n.toLocaleString('en-IN');
  const step = (k, d) => { if (d > 0 && total >= 10) return setToast({ msg: 'You can book up to 10 tickets at a time.' }); setQty(q => ({ ...q, [k]: Math.max(0, q[k] + d) })); };
  const share = async () => { try { if (navigator.share) await navigator.share({ title: e.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); setToast({ msg: 'Link copied to clipboard', ok: true }); } } catch {} };
  const book = () => {
    if (!user) return nav('/login');
    if (!total) return setToast({ msg: 'Please choose at least one ticket.' });
    setPay(true);
  };
  const closeCheckout = () => { setPay(false); setQty({ General: 0, VIP: 0, Premium: 0 }); load(); };
  const mapQ = encodeURIComponent(`${e.venue} ${e.city}`), rc = e.rating?.count || 0;
  const money = n => quote ? inr(n) : '—';
  const round = 'flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition hover:border-gold hover:text-gold';
  return (<>
    <section className="bg-[#070b18] px-4 pb-14 pt-28 text-white sm:px-6" style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, rgba(90,80,200,.22), transparent 45%), radial-gradient(circle at 90% 90%, rgba(212,163,115,.18), transparent 40%)' }}>
      <div className="mx-auto grid max-w-[1400px] items-start gap-7 rounded-3xl border border-gold/30 p-4 sm:p-6 md:grid-cols-2 xl:grid-cols-[1fr_1.1fr_390px]">
        <div className="relative min-h-[320px] self-stretch overflow-hidden rounded-2xl">
          <img src={e.image} alt={e.title} className="absolute inset-0 h-full w-full object-cover" />
          {e.views >= 800 && <span className="absolute left-4 top-4 rounded-full border border-gold bg-[#0b1220]/80 px-4 py-1.5 text-sm font-bold">🔥 Trending</span>}
          <div className="absolute bottom-4 right-4 flex gap-2 rounded-full bg-[#0b1220]/70 p-1.5 backdrop-blur">
            <button onClick={share} aria-label="Share event" className={round}><Ic k="share" /></button>
            <button onClick={() => user ? toggleSave(e._id) : nav('/login')} aria-label="Save event" aria-pressed={!!saved} className={`${round} ${saved ? 'text-red-400' : ''}`}><Ic k="heart" fill={saved ? 'currentColor' : 'none'} /></button></div>
        </div>

        <div>
          <Link to="/events" className="text-sm text-white/70 hover:text-gold">← Back to Events</Link>
          <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl" style={SERIF}>{e.title}</h1>
          <p className="mt-2 text-lg text-white/80">{catLabel(e.category)} • {e.city}</p>
          <p className="mt-4"><span className="text-gold">★</span> <b>{rc ? e.rating.avg : 'New'}</b> <span className="text-white/70">{rc ? `(${rc} review${rc > 1 ? 's' : ''})` : '(no reviews yet)'}</span></p>
          <p className="mt-4 flex items-center gap-3"><span className="text-gold"><Ic k="cal" /></span>{eventDate(e)} • {e.time}</p>
          <p className="mt-2 flex items-center gap-3"><span className="text-gold"><Ic k="pin" /></span>{e.venue}, {e.city}</p>
          <div className="mt-5 flex flex-wrap gap-2">{[catLabel(e.category), e.mode === 'online' ? 'Online' : 'In person', e.city].map(t => <span key={t} className="rounded-full border border-gold/40 px-4 py-1.5 text-sm">{t}</span>)}</div>
          <p className="mt-5 text-sm leading-relaxed text-white/80">{e.description}</p>
          <div className="mt-5 border-t border-white/15 pt-4"><p className="text-sm text-gold">Organized by</p><p className="mt-2 flex items-center gap-3 font-semibold"><span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 text-gold">✦</span>{e.organizer}</p></div>
        </div>

        <div className="rounded-2xl bg-[#fbf3e6] p-5 text-navy md:col-span-2 xl:col-span-1">
          <h2 className="text-xl font-semibold" style={SERIF}>Book Your Tickets</h2>
          {cancelled && <p className="mt-3 rounded-xl bg-red-500/10 p-3 text-sm font-semibold text-red-600">This event has been cancelled. Bookings are refunded in full.</p>}
          <div className="mt-3 divide-y divide-black/10">{types.map(([k, label, note]) => (
            <div key={k} className={`flex items-center gap-3 rounded-xl px-2 py-3 ${qty[k] ? 'bg-white' : ''}`}>
              <button type="button" disabled={cancelled} aria-label={qty[k] ? `Clear ${label}` : `Select ${label}`} aria-pressed={!!qty[k]} onClick={() => qty[k] ? setQty(x => ({ ...x, [k]: 0 })) : step(k, 1)} className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-navy/50">{qty[k] > 0 && <span className="h-2.5 w-2.5 rounded-full bg-navy" />}</button>
              <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{label}</p><p className="text-xs text-slate-600">{note}</p></div>
              <div className="text-right"><b className="block text-sm">{free ? 'Free' : inr(unit(k))}</b>
                <span className="mt-1 inline-flex items-center rounded-full bg-black/5"><button type="button" aria-label={`Remove ${label}`} disabled={!qty[k]} onClick={() => step(k, -1)} className="h-7 w-7 rounded-full hover:bg-gold/30 disabled:opacity-30">−</button><b aria-label={`${label} quantity`} className="w-6 text-center text-sm">{qty[k]}</b><button type="button" aria-label={`Add ${label}`} disabled={cancelled} onClick={() => step(k, 1)} className="h-7 w-7 rounded-full hover:bg-gold/30 disabled:opacity-30">+</button></span></div>
            </div>))}</div>
          <div className="mt-4 space-y-1 rounded-xl bg-[#f7e4c8] p-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{free ? 'Free' : inr(subtotal)}</span></div>
            <div className="flex justify-between"><span>Booking Fee</span><span>{total ? money(quote?.fee) : inr(0)}</span></div>
            {quote?.tax > 0 && <div className="flex justify-between"><span>Taxes</span><span>{inr(quote.tax)}</span></div>}
            <div className="flex justify-between border-t border-black/10 pt-2 text-lg font-bold"><span>Total</span><span>{total ? money(quote?.total) : inr(0)}</span></div>
          </div>
          <button disabled={cancelled} onClick={book} className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#eebf8c] to-[#c9945a] py-3.5 font-bold text-ink transition hover:brightness-105 disabled:opacity-50">{cancelled ? 'Event cancelled' : free ? 'Reserve Free Ticket →' : 'Proceed to Payment →'}</button>
          <p className="mt-3 text-center text-xs text-slate-600">Free cancellation up to {e.cancelHours ?? 48} hours before the event (booking fee is non-refundable).</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-x-10 gap-y-3 text-sm text-white/80">
        <span>🔒 Secure Booking</span><span>🎟 Instant Ticket</span><a href={gcal(e)} target="_blank" rel="noreferrer" className="hover:text-gold">📅 Add to Calendar</a><Link to="/contact" className="hover:text-gold">💬 Help & Support</Link></div>
    </section>
    <section className="bg-cream pb-20 pt-10 dark:bg-navy">
      <div className="mx-auto grid max-w-[1500px] gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_400px] lg:px-10">
        <div className="space-y-8">
          <LiveUpdates event={e} />
          <EventMap event={e} />
          <Card><Reviews eventId={e._id} onChange={load} /></Card>
        </div>
        <aside className="space-y-6">
          <Card className="!p-5"><h2 className="font-bold">Event Map</h2><MapEmbed venue={e.venue} city={e.city} />
            <a href={`https://www.google.com/maps/search/?api=1&query=${mapQ}`} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-bronze hover:underline dark:text-gold">Open in Google Maps ↗</a></Card>
          <WeatherCard id={e._id} />
          <Card className="!p-5"><div className="flex items-center justify-between"><h2 className="font-bold">Reviews</h2><button onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm font-semibold text-bronze dark:text-gold">View All →</button></div>
            <div className="mt-4 flex items-center gap-4"><div className="flex">{reviews.slice(0, 4).map((r, i) => <span key={r._id} style={{ marginLeft: i ? -10 : 0 }} className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f6dcb4] to-[#d4a373] text-sm font-bold text-ink ring-2 ring-white dark:ring-[#111a2c]">{(r.user?.name || '?')[0].toUpperCase()}</span>)}</div>
              <p className="text-sm"><span className="text-gold">★</span> <b>{rc ? e.rating.avg : '—'}</b> <span className="text-slate-500 dark:text-white/60">({rc} review{rc === 1 ? '' : 's'})</span></p></div></Card>
        </aside>
      </div>
    </section>
    {toast && <Toast msg={toast.msg} type={toast.ok ? 'success' : 'warn'} />}
    {pay && <PaymentModal event={e} items={items} attendee={a} setAttendee={setA} guests={guests} setGuests={setGuests} onClose={closeCheckout} />}
  </>);
}

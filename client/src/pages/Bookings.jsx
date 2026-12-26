import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import Ticket from '../components/Ticket';
import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';
import { download, gcal } from '../lib';

const CARD = 'rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none';
const today = () => new Date().toISOString().slice(0, 10);
const groupOf = b => b.status === 'cancelled' ? 'Cancelled' : b.event.date.slice(0, 10) < today() ? 'Past' : 'Upcoming';

export default function Bookings() {
  const [list, setList] = useState(null), [msg, setMsg] = useState(''), [tab, setTab] = useState('All'), [sp] = useSearchParams();
  const load = () => api.get('/bookings/mine').then(r => setList(r.data.filter(b => b.event))).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  const cancel = async b => {
    if (!confirm(`Cancel ${b.bookingId}? Refund policy: 100% up to ${b.event.cancelHours ?? 48}h before the event, 50% up to half that time, none after.`)) return;
    try { const { data } = await api.post(`/bookings/${b._id}/cancel`); setMsg(data.refund ? `Cancellation accepted. Refund of ₹${data.refund} is ${data.status === 'processed' ? 'processed' : 'being processed'}.` : 'Booking cancelled.'); load(); } catch (x) { setMsg(x.response?.data?.message || 'Could not cancel'); }
  };
  const all = list || [], shown = all.filter(b => tab === 'All' || groupOf(b) === tab);
  const act = 'rounded-full border border-gold/60 px-4 py-2 text-xs font-medium transition hover:bg-gold/15';
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Your tickets" title="My" accent="Bookings" text="Your e-tickets, QR codes and payments in one place." images={BANNERS.bookings} />
      <div className="mx-auto min-h-[40vh] max-w-[1320px] px-4 pb-16 pt-8 sm:px-6">
        {sp.get('new') && <p className="mb-4 rounded-2xl bg-green-500/15 p-4 text-sm font-medium text-green-700 dark:text-green-300">Payment successful ✓ — your e-ticket is ready.</p>}
        {msg && <p role="status" className="mb-4 rounded-2xl bg-gold/20 p-4 text-sm">{msg}</p>}
        <div className="flex flex-wrap gap-2">{['All', 'Upcoming', 'Past', 'Cancelled'].map(t => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-full border px-5 py-2 text-sm font-semibold ${tab === t ? 'border-gold bg-gold text-ink' : 'border-gold/40'}`}>{t} ({all.filter(b => t === 'All' || groupOf(b) === t).length})</button>))}</div>
        {!list ? <p className="py-20 text-center">Loading…</p> : !shown.length && <div className={`${CARD} mt-6 p-10 text-center`}><p className="font-semibold">{all.length ? `No ${tab.toLowerCase()} bookings` : 'No bookings yet'}</p><Link to="/events" className="btn mt-5">Explore events</Link></div>}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-2">{shown.map(b => { const off = b.status === 'cancelled'; return (
          <article key={b._id} className={`${CARD} min-w-0 p-3 sm:p-4`}>
            <div className="overflow-hidden rounded-xl ring-1 ring-gold/30"><Ticket b={b} e={b.event} /></div>
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">{off ? <b className="text-red-500">Cancelled</b> : <b className="text-green-600 dark:text-green-400">{b.checkedIn ? 'Checked in' : 'Confirmed'}</b>} · Payment: <b className="capitalize">{(b.paymentStatus || 'successful').replace('_', ' ')}</b>
              {b.fee > 0 && ` · Tickets ₹${b.subtotal} + booking fee ₹${b.fee}${b.tax ? ` + tax ₹${b.tax}` : ''}`}</p>
            {off && b.refundStatus !== 'none' && <p className="mt-1 text-xs text-bronze dark:text-gold">Refund ₹{b.refund || 0}: <b className="capitalize">{b.refundStatus}</b>{b.refundStatus === 'requested' && ' (awaiting approval)'}</p>}
            {!off && <div className="mt-3 flex flex-wrap gap-2">
              <a className={act} href={gcal(b.event)} target="_blank" rel="noreferrer">Add to Google Calendar</a>
              <button className={act} onClick={() => download(`/bookings/${b._id}/calendar.ics`, `${b.bookingId}.ics`)}>.ics</button>
              <Link className={act} to={`/events/${b.event._id}#reviews`}>Review</Link>
              <button className="rounded-full border border-red-400 px-4 py-2 text-xs font-medium text-red-500 hover:bg-red-400/10" onClick={() => cancel(b)}>Cancel booking</button>
            </div>}
          </article>); })}</div>
      </div>
    </div>
  );
}

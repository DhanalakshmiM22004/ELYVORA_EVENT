import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { download, gcal, startAt, itemsText } from '../lib';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = n => String(n).padStart(2, '0'), key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const evDay = e => new Date(e.date).toISOString().slice(0, 10);      // events are stored as UTC-midnight dates
const nice = e => startAt(e).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
const Chev = ({ d }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
// My Calendar: month grid (days with bookings are marked) + upcoming events with "Add to Google Calendar"
export default function Calendar({ embedded = false }) {
  const token = localStorage.getItem('ely_token'), now = new Date(), today = key(now.getFullYear(), now.getMonth(), now.getDate());
  const [list, setList] = useState(null), [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() }), [sel, setSel] = useState(today);
  useEffect(() => { if (token) api.get('/bookings/mine').then(r => setList(r.data.filter(b => b.status !== 'cancelled' && b.event))).catch(() => setList([])); }, []);
  const header = <PageHero eyebrow="Your schedule" title="My" accent="Calendar" text="Manage your upcoming events." images={BANNERS.calendar} />;
  if (!token) return <>{embedded ? null : header}<section className="bg-cream px-5 pb-24 pt-12 text-center dark:bg-navy"><p className="text-lg font-semibold">Log in to see your calendar</p><p className="mt-1 text-slate-600 dark:text-white/70">Every event you book is added here automatically.</p><Link to="/login" className="btn mt-6">Login</Link></section></>;
  const byDay = {}; (list || []).forEach(b => (byDay[evDay(b.event)] ||= []).push(b));
  const upcoming = (list || []).filter(b => startAt(b.event) >= now).sort((a, b) => startAt(a.event) - startAt(b.event));
  const past = (list || []).filter(b => startAt(b.event) < now).sort((a, b) => startAt(b.event) - startAt(a.event));
  const offset = (new Date(view.y, view.m, 1).getDay() + 6) % 7, count = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  const go = d => setView(v => { const t = new Date(v.y, v.m + d, 1); return { y: t.getFullYear(), m: t.getMonth() }; });
  const picked = byDay[sel] || [], shown = picked.length ? picked : upcoming.slice(0, 6), title = picked.length ? `Events on ${new Date(sel + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}` : 'Upcoming Events';
  return (<>
    {embedded ? <h1 className="mb-6 text-3xl font-bold md:text-4xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>My Calendar</h1> : header}
    <section className={embedded ? '' : 'bg-cream pb-16 pt-8 dark:bg-navy'}>
      <div className={embedded ? 'grid gap-6 xl:grid-cols-[1.45fr_1fr]' : 'mx-auto grid max-w-[1320px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[1.45fr_1fr]'}>
        <div className="rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none p-6 md:p-8">
          <div className="mb-6 flex items-center justify-center gap-6"><button onClick={() => go(-1)} aria-label="Previous month" className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gold/20"><Chev d="M15 18l-6-6 6-6" /></button>
            <h2 className="min-w-[10rem] text-center text-lg font-bold">{MONTHS[view.m]} {view.y}</h2><button onClick={() => go(1)} aria-label="Next month" className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gold/20"><Chev d="M9 6l6 6-6 6" /></button></div>
          <div className="grid grid-cols-7 gap-y-2 text-center">{DAYS.map(d => <span key={d} className="pb-2 text-xs font-semibold text-slate-500 dark:text-white/55">{d}</span>)}
            {cells.map((d, i) => { if (!d) return <span key={'x' + i} />; const k = key(view.y, view.m, d), has = byDay[k], isSel = k === sel, isToday = k === today, past = k < today;
              return <button key={k} onClick={() => setSel(k)} aria-label={`${d} ${MONTHS[view.m]}${has ? ', has events' : ''}`} aria-pressed={isSel} className="relative mx-auto flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold transition hover:bg-gold/20">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${isSel ? 'bg-navy text-white dark:bg-gold dark:text-ink' : isToday ? 'ring-2 ring-gold' : ''} ${past && !isSel ? 'text-slate-400 dark:text-white/40' : ''}`}>{d}</span>
                {has && <span className={`absolute bottom-0 h-1.5 w-1.5 rounded-full ${isSel ? 'bg-gold dark:bg-ink' : 'bg-gold'}`} />}</button>; })}</div>
          <p className="mt-6 text-center text-xs text-slate-500 dark:text-white/55">● marks days with bookings · reminders arrive 7 days, 1 day, 2 hours and 30 minutes before</p>
        </div>
        <div className="rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none p-6 md:p-8">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2>{picked.length > 0 && <button onClick={() => setSel('')} className="text-xs font-semibold text-bronze dark:text-gold">Show all upcoming</button>}</div>
          {list === null && <p className="mt-6 text-sm text-slate-500">Loading…</p>}
          <div className="mt-5 space-y-5">{shown.map(b => (
            <div key={b._id} className="border-b border-black/5 pb-5 last:border-0 last:pb-0 dark:border-white/10">
              <div className="flex items-center gap-4"><img src={b.event.image} alt={b.event.title} className="h-16 w-16 shrink-0 rounded-xl object-cover" /><div className="min-w-0"><Link to={`/events/${b.event._id}`} className="block truncate font-bold hover:text-bronze dark:hover:text-gold">{b.event.title}</Link>
                <p className="text-sm text-slate-600 dark:text-white/70">{nice(b.event)} · {b.event.time}</p><p className="text-xs text-slate-500 dark:text-white/55">{itemsText(b)}</p></div></div>
              <div className="mt-3 flex flex-wrap gap-2"><a href={gcal(b.event)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold bg-gold/10 px-5 py-2 text-sm font-semibold text-bronze transition hover:bg-gold hover:text-ink dark:text-gold dark:hover:text-ink"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /></svg>Add to Google Calendar</a>
                <button onClick={() => download(`/bookings/${b._id}/calendar.ics`, `${b.bookingId}.ics`)} className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold transition hover:border-gold dark:border-white/15">.ics (Outlook)</button></div></div>))}
            {list && !shown.length && <div className="py-8 text-center"><p className="font-semibold">No upcoming events</p><p className="mt-1 text-sm text-slate-600 dark:text-white/70">Book an event and it appears here automatically.</p><Link to="/events" className="btn mt-5">Explore events</Link></div>}</div>
          {!picked.length && past.length > 0 && <div className="mt-6 border-t border-black/10 pt-5 dark:border-white/15"><h3 className="text-sm font-bold">Past Events</h3>
            {past.slice(0, 4).map(b => <Link key={b._id} to={`/events/${b.event._id}`} className="mt-3 flex justify-between gap-3 text-sm hover:text-bronze dark:hover:text-gold"><span className="truncate">{b.event.title}</span><span className="shrink-0 text-slate-500 dark:text-slate-400">{nice(b.event)}</span></Link>)}</div>}
        </div>
      </div>
    </section>
  </>);
}

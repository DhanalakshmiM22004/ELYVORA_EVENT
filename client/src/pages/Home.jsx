import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Hero from '../components/Hero';
import { gcal, startAt } from '../lib';
const SERIF = { fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" };
const P = {
  Music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  Corporate: 'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M10 13v2h4v-2',
  Arts: 'M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.2-1.6-.3-.9.2-1.9 1.3-1.9H17a4 4 0 0 0 4-4c0-5-4-10.5-9-10.5zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  Food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8h4',
  Sports: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8l3.5 2.5-1.3 4H9.8l-1.3-4zM12 8V2M15.5 10.5l5-1.5M14.2 14.5l3 4M9.8 14.5l-3 4M8.5 10.5l-5-1.5',
  Education: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 10v6',
  Wedding: 'M8 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM16 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM6.5 7 8 4l1.5 3L8 9z',
  Gaming: 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.5 7A3 3 0 0 0 4.2 19c.8 0 1.5-.4 2-1l1.8-2.2h8l1.8 2.2c.5.6 1.2 1 2 1a3 3 0 0 0 2.9-3.8l-1.5-7A4 4 0 0 0 17.3 5z',
  bolt: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z', spark: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z', pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2', cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  headset: 'M3 14v-2a9 9 0 0 1 18 0v2M21 14v3a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 1zM3 14v3a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 1zM21 19a4 4 0 0 1-4 4h-3',
  arrow: 'M5 12h14M13 6l6 6-6 6', mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6' };
const Ico = ({ k, s = 20, fill = 'none', className = '' }) => <svg className={className} width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={P[k]} /></svg>;
const CATS = [['Music', 'Music'], ['Corporate', 'Business'], ['Arts', 'Art & Culture'], ['Food', 'Food & Drinks'], ['Sports', 'Sports'], ['Education', 'Workshops'], ['Wedding', 'Weddings'], ['Gaming', 'Gaming']];
const H2 = 'text-3xl font-semibold text-navy dark:text-white md:text-4xl';
const SUB = 'text-slate-600 dark:text-white/70';
const Label = ({ icon, children }) => <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-bronze dark:text-gold"><Ico k={icon} s={14} fill="currentColor" />{children}<span className="h-px w-12 bg-bronze/50 dark:bg-gold/50" /></p>;
const Pill = ({ to, children, outline }) => <Link to={to} className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 ${outline ? 'border border-bronze text-bronze hover:bg-gold/10 dark:border-gold dark:text-gold' : 'bg-gradient-to-r from-[#e6b583] to-[#d4a373] text-ink hover:brightness-110'}`}>{children} →</Link>;
const dateParts = d => ({ day: new Date(d).toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'UTC' }), mon: new Date(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase() });
const longDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const reviews = r => !r?.count ? 'New' : `${r.avg} (${r.count >= 1000 ? Math.round(r.count / 1000) + 'K' : r.count} Review${r.count > 1 ? 's' : ''})`;
const Heart = ({ e, cls }) => { const { user, toggleSave } = useAuth(), nav = useNavigate(), saved = user?.saved?.includes(e._id); return <button onClick={() => user ? toggleSave(e._id) : nav('/login')} aria-label="Save event" className={`${cls} flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0b1220]/70 backdrop-blur transition hover:border-gold ${saved ? 'text-red-400' : 'text-white'}`}><Ico k="heart" s={16} fill={saved ? 'currentColor' : 'none'} /></button>; };
function TrendCard({ e }) {
  const d = dateParts(e.date);
  return (
    <article className="group relative flex h-[330px] flex-col justify-end overflow-hidden rounded-2xl border border-gold/40 bg-ink shadow-[0_10px_30px_rgba(11,18,32,.2)] transition duration-300 hover:-translate-y-1.5 hover:border-gold dark:shadow-[0_10px_40px_rgba(0,0,0,.45)]">
      <img src={e.image} alt={e.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/55 to-transparent" />
      <div className="absolute left-4 top-4 rounded-xl border border-white/15 bg-[#0b1220]/85 px-3 py-1.5 text-center backdrop-blur"><b className="block text-2xl leading-none text-white" style={SERIF}>{d.day}</b><span className="text-[10px] font-semibold tracking-widest text-gold">{d.mon}</span></div>
      <Heart e={e} cls="absolute right-4 top-4" />
      <div className="relative p-5 text-white">
        <h3 className="text-lg font-bold leading-snug">{e.title}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/70"><Ico k="pin" s={13} className="text-gold" />{e.venue}, {e.city}</p>
        <p className="mt-1 text-xs text-white/70"><span className="text-gold">★</span> {reviews(e.rating)}</p>
        <div className="mt-3 flex items-end justify-between"><b className="text-xl" style={SERIF}>{e.price ? `₹${e.price.toLocaleString('en-IN')}` : 'Free'}</b>
          <Link to={`/events/${e._id}`} className="rounded-lg bg-gradient-to-r from-[#e6b583] to-[#d4a373] px-4 py-2 text-xs font-bold text-ink transition hover:brightness-110">{e.price ? 'Book Now' : 'Register'} →</Link></div>
      </div>
    </article>
  );
}
function CalRow({ e }) {
  const d = dateParts(e.date), left = Math.max(0, Math.ceil((startAt(e) - Date.now()) / 864e5));
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
      <div className="flex flex-1 flex-wrap items-center gap-5 rounded-2xl bg-gradient-to-r from-[#fcefdc] via-[#f6dfbc] to-[#ebbd86] p-4 pr-6 text-ink shadow-[0_10px_30px_rgba(11,18,32,.15)] ring-1 ring-gold/30 dark:shadow-[0_10px_40px_rgba(0,0,0,.4)]">
        <div className="px-3 text-center"><span className="block text-sm font-semibold tracking-widest text-[#8a5a1d]">{d.mon}</span><b className="block text-4xl leading-none" style={SERIF}>{d.day}</b></div>
        <img src={e.image} alt={e.title} loading="lazy" className="h-24 w-36 rounded-xl object-cover" />
        <div className="min-w-[180px] flex-1"><h3 className="text-lg font-bold">{e.title}</h3>
          <p className="mt-1.5 flex items-center gap-2 text-sm"><Ico k="pin" s={15} />{e.venue}, {e.city}</p><p className="mt-1 flex items-center gap-2 text-sm"><Ico k="clock" s={15} />{e.time} onwards</p></div>
        <div className="hidden h-16 w-px bg-ink/15 lg:block" />
        <a href={gcal(e)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#e0a96f] to-[#c98f55] px-5 py-3 text-sm font-bold text-ink shadow transition hover:brightness-110"><Ico k="cal" s={16} />Add to Calendar</a>
      </div>
      <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-gold/50 bg-white px-6 py-4 text-center shadow-soft backdrop-blur dark:border-gold/40 dark:bg-white/[.04] dark:shadow-none lg:w-40"><Ico k="clock" s={20} className="text-bronze dark:text-gold" /><b className="mt-1 text-3xl text-bronze dark:text-gold" style={SERIF}>{left}</b><span className="text-sm text-slate-600 dark:text-white/80">{startAt(e) < Date.now() ? 'Event over' : left === 1 ? 'Day Left' : 'Days Left'}</span></div>
    </div>
  );
}
// Upcoming event card: photo with date badge, category pill, heart; overlapping details panel
function UpCard({ e }) {
  const d = dateParts(e.date);
  return (
    <article className="group overflow-hidden rounded-3xl border border-gold/40 bg-ink shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-gold">
      <div className="relative h-60 overflow-hidden xl:h-72">
        <img src={e.image} alt={e.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20" />
        <div className="absolute left-4 top-4 rounded-xl bg-[#f3e1c4] px-3.5 py-2 text-center text-ink shadow"><b className="block text-2xl leading-none" style={SERIF}>{d.day}</b><span className="text-[11px] font-bold tracking-wider">{d.mon}</span></div>
        <Heart e={e} cls="absolute right-4 top-4" />
        <span className="absolute bottom-8 left-4 rounded-full border border-white/30 bg-ink/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">{e.category}</span>
      </div>
      <div className="relative -mt-5 rounded-t-3xl bg-white p-5 text-navy dark:bg-[#fbf6ee]">
        <h3 className="flex items-center gap-2 text-[17px] font-bold"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#f1d3a6] to-[#d4a373] text-ink"><Ico k="spark" s={12} fill="currentColor" /></span>{e.title}</h3>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600"><Ico k="cal" s={14} className="text-bronze" />{longDate(e.date)} · {e.time}<span className="flex items-center gap-1"><Ico k="pin" s={13} className="text-bronze" />{e.city}</span></p>
        <div className="mt-4 flex items-center justify-between"><b className="text-lg text-bronze">{e.price ? `₹${e.price.toLocaleString('en-IN')} onwards` : 'Free'}</b>
          <Link to={`/events/${e._id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-ink hover:text-gold">{e.price ? 'Book Now' : 'Register'} <Ico k="arrow" s={13} /></Link></div>
      </div>
    </article>
  );
}
const Envelope = () => (
  <svg viewBox="0 0 320 200" className="mx-auto w-full max-w-[300px]" fill="none" aria-hidden="true">
    <defs><linearGradient id="nlr" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#E7BE86" stopOpacity=".05" /><stop offset=".5" stopColor="#F1D3A6" /><stop offset="1" stopColor="#A56F28" stopOpacity=".4" /></linearGradient>
      <linearGradient id="nlg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity=".08" /></linearGradient></defs>
    <g transform="rotate(-14 160 100)"><ellipse cx="160" cy="108" rx="142" ry="34" stroke="url(#nlr)" strokeWidth="2.5" opacity=".55" />
      <rect x="95" y="52" width="130" height="92" rx="10" fill="url(#nlg)" stroke="#fff" strokeOpacity=".55" />
      <path d="M95 60 160 108 225 60" stroke="#fff" strokeOpacity=".7" strokeWidth="2" /><path d="M95 142 152 98M225 142 168 98" stroke="#fff" strokeOpacity=".3" />
      <path d="M20 118C70 156 260 156 304 104" stroke="url(#nlr)" strokeWidth="3.5" /></g>
    {[[48, 38, 9], [282, 28, 7], [300, 158, 6], [20, 150, 5]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z`} fill="#E7BE86" opacity=".85" />)}
  </svg>
);
export default function Home() {
  const [events, setEvents] = useState([]);
  const [mail, setMail] = useState(''), [nl, setNl] = useState({ busy: false, msg: '', err: false });
  useEffect(() => { api.get('/events').then(r => setEvents(r.data.filter(e => e.status !== 'cancelled'))); }, []);
  const now = Date.now(), upcomingAll = events.filter(e => +startAt(e) > now).sort((a, b) => startAt(a) - startAt(b));
  const shown = upcomingAll.length ? upcomingAll : [...events].sort((a, b) => startAt(b) - startAt(a));   // nothing upcoming: show recent events
  const count = k => events.filter(e => e.category === k).length;
  const subscribe = async e => {
    e.preventDefault(); setNl({ busy: true, msg: '', err: false });
    try { const { data } = await api.post('/newsletter', { email: mail }); setNl({ busy: false, msg: data.message, err: false }); setMail(''); }
    catch (x) { setNl({ busy: false, msg: x.response?.data?.message || 'Could not subscribe. Is the server running?', err: true }); }
  };
  return (<>
    <Hero />
    {/* ===== Popular Categories · Trending · Calendar — follow the light / dark theme ===== */}
    <div id="home-content" className="bg-cream pb-10 pt-16 text-navy dark:bg-navy dark:text-white">
      <div className="mx-auto max-w-[1500px] space-y-24 px-5 sm:px-8 lg:px-10">
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4"><div><Label icon="bolt">Explore</Label><h2 className={`mt-3 ${H2}`} style={SERIF}>Popular Categories</h2><p className={`mt-2 text-sm ${SUB}`}>Find events that match your interests.</p></div>
            <Link to="/categories" className="flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-bronze dark:text-white dark:hover:text-gold">View All <span className="text-bronze dark:text-gold">→</span></Link></div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">{CATS.map(([k, name]) => (
            <Link key={k} to={`/events?category=${k}`} className="group flex flex-col items-center rounded-2xl border border-black/10 bg-white px-3 py-6 text-center shadow-soft backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-gold dark:border-white/15 dark:bg-white/[.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,.06)] dark:hover:bg-gold/[.07]">
              <span className="text-bronze transition group-hover:scale-110 dark:text-gold"><Ico k={k} s={38} /></span><b className="mt-4 text-sm text-navy dark:text-white">{name}</b><span className="mt-1 text-xs text-slate-500 dark:text-white/60">{count(k)} Event{count(k) === 1 ? '' : 's'}</span></Link>))}</div>
        </section>
        <section className="grid gap-8 lg:grid-cols-[300px_1fr] lg:items-center">
          <div><Label icon="bolt">Trending</Label><h2 className={`mt-3 ${H2}`} style={SERIF}>Trending Events</h2><p className={`mt-3 ${SUB}`}>Don't miss out on what's popular right now!</p><span className="my-6 block h-px w-16 bg-bronze/60 dark:bg-gold/60" /><Pill to="/events">View All</Pill></div>
          <div className="grid gap-5 md:grid-cols-3">{events.slice(0, 3).map(e => <TrendCard key={e._id} e={e} />)}</div>
        </section>
        <section className="grid gap-8 lg:grid-cols-[300px_1fr] lg:items-center">
          <div><Label icon="spark">Upcoming Events</Label><h2 className={`mt-3 ${H2}`} style={SERIF}>Mark Your Calendar</h2><p className={`mt-3 ${SUB}`}>Stay updated with upcoming events in your city.</p><div className="mt-6"><Pill to="/calendar" outline>View Calendar</Pill></div></div>
          <div className="space-y-4">{shown.slice(0, 3).map(e => <CalRow key={e._id} e={e} />)}{!shown.length && <p className="rounded-2xl border border-black/10 p-6 text-slate-600 dark:border-white/15 dark:text-white/70">No upcoming events right now — check back soon.</p>}</div>
        </section>
      </div>
    </div>
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      {/* ===== Upcoming Events ===== */}
      <section className="pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[.2em] text-bronze dark:text-gold"><span className="h-px w-8 bg-bronze/60 dark:bg-gold/60" />Don't miss out<span className="h-px w-20 bg-bronze/40 dark:bg-gold/40" /></p>
          <h2 className="mt-3 text-4xl font-semibold text-navy dark:text-white md:text-5xl" style={SERIF}>{upcomingAll.length || !shown.length ? 'Upcoming Events' : 'Recent Events'}</h2><p className={`mt-2 ${SUB}`}>Discover amazing events happening near you.</p></div>
          <Link to="/events" className="inline-flex items-center gap-2 rounded-full border border-navy/70 px-6 py-3 text-sm font-semibold text-navy transition hover:bg-navy hover:text-white dark:border-white/60 dark:text-white dark:hover:border-gold dark:hover:text-gold dark:hover:bg-transparent">View All Events <Ico k="arrow" s={15} /></Link></div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{shown.slice(0, 3).map(e => <UpCard key={e._id} e={e} />)}</div>
        {!shown.length && <p className={SUB}>No upcoming events right now — check back soon.</p>}
      </section>
      {/* ===== Why choose ===== */}
      <section className="relative pt-24">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-bronze dark:text-gold">Why choose ELYVORA</p>
        <h2 className="mt-3 text-3xl font-semibold text-navy dark:text-white md:text-4xl" style={SERIF}>Discover · Plan · Book · <span className="text-bronze dark:text-gold">Attend</span> · Remember</h2>
        <p className={`mt-2 ${SUB}`}>Your complete event companion for every moment.</p>
        <span className="pointer-events-none absolute right-6 top-24 hidden text-gold md:block"><Ico k="spark" s={26} fill="currentColor" /></span>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[['bolt', 'Easy Booking', 'Book your tickets in just a few clicks.', '/events'], ['shield', 'Secure Payment', 'Safe and reliable payment processing.', '/services'], ['bell', 'Smart Reminders', 'Never miss an important event.', '/calendar'], ['headset', '24/7 Support', "We're here whenever you need help.", '/contact']].map(([ic, t, d, to]) => (
          <div key={t} className="flex flex-col items-center rounded-2xl border border-gold/20 bg-white p-7 text-center shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-gold/60 dark:bg-[#111a2c]">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#f6dcb4] to-[#d4a373] text-ink shadow"><Ico k={ic} s={28} fill={ic === 'bolt' ? 'currentColor' : 'none'} /></span>
            <h3 className="mt-5 text-lg font-bold text-navy dark:text-white">{t}</h3><p className={`mt-1 mb-5 text-sm ${SUB}`}>{d}</p>
            <Link to={to} aria-label={t} className="mt-auto flex h-9 w-9 items-center justify-center rounded-full border border-gold/60 text-bronze transition hover:bg-gold hover:text-ink dark:text-gold"><Ico k="arrow" s={15} /></Link></div>))}</div>
      </section>
      {/* ===== Newsletter ===== */}
      <section className="relative mt-24 overflow-hidden rounded-[2rem] bg-ink p-8 text-white md:p-12" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(212,163,115,.16), transparent 45%)' }}>
        <svg className="pointer-events-none absolute -left-10 bottom-0 h-full w-72 opacity-60" viewBox="0 0 200 300" fill="none"><path d="M-20 260C60 230 80 160 20 100M-20 290C90 250 120 150 40 60" stroke="#D4A373" strokeWidth="1.5" /></svg>
        <div className="relative grid items-center gap-8 md:grid-cols-[320px_1fr]"><Envelope />
          <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Stay updated</p><h2 className="mt-2 text-3xl font-semibold md:text-4xl" style={SERIF}>Never miss an experience</h2><p className="mt-2 text-white/75">Get the latest events, offers and exclusive updates.</p>
            <form onSubmit={subscribe} className="mt-6 flex flex-col gap-3 sm:flex-row"><label className="flex flex-1 items-center gap-3 rounded-full bg-[#fbf6ee] px-5 text-navy"><Ico k="mail" s={18} /><input type="email" required value={mail} onChange={e => setMail(e.target.value)} placeholder="Enter your email address" className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-slate-500" /></label>
              <button disabled={nl.busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e6b583] to-[#d4a373] px-7 py-3.5 text-sm font-bold text-ink transition hover:brightness-110 disabled:opacity-60">{nl.busy ? 'Subscribing…' : 'Subscribe'} <Ico k="arrow" s={15} /></button></form>
            {nl.msg && <p className={`mt-3 text-sm ${nl.err ? 'text-red-400' : 'text-gold'}`}>{nl.msg}</p>}</div></div>
      </section>
    </div>
  </>);
}

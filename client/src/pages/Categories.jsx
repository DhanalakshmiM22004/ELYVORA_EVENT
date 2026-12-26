import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BANNERS } from '../bannerImages';
import PageHero from '../components/PageHero';
import api from '../api';
import { CatIcon, catLabel, byOrder } from '../catIcons';
const Headphones = () => (
  <svg viewBox="0 0 260 220" className="mx-auto w-full max-w-[300px]" fill="none" aria-hidden="true">
    <defs><radialGradient id="hg" cx=".5" cy=".5" r=".5"><stop stopColor="#7C5CFF" stopOpacity=".55" /><stop offset=".6" stopColor="#D4A373" stopOpacity=".18" /><stop offset="1" stopColor="#0b1220" stopOpacity="0" /></radialGradient>
      <linearGradient id="hb" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F5D9AE" /><stop offset="1" stopColor="#B07A3C" /></linearGradient><linearGradient id="hc" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#cfc6b8" /></linearGradient></defs>
    <ellipse cx="130" cy="120" rx="125" ry="95" fill="url(#hg)" />
    <path d="M42 130C36 56 92 22 130 22s94 34 88 108" stroke="url(#hb)" strokeWidth="14" strokeLinecap="round" />
    <path d="M52 128C50 70 92 38 130 38" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    <rect x="22" y="104" width="52" height="86" rx="24" fill="url(#hc)" /><rect x="186" y="104" width="52" height="86" rx="24" fill="url(#hc)" />
    <rect x="52" y="116" width="26" height="62" rx="13" fill="url(#hb)" /><rect x="182" y="116" width="26" height="62" rx="13" fill="url(#hb)" />
    {[[198, 34, 7], [232, 62, 5], [30, 52, 5], [236, 150, 4]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z`} fill="#F5D9AE" />)}
  </svg>
);
// Categories: dark header, cream/dark panel of category cards, promo banner
export default function Categories() {
  const [cats, setCats] = useState([]), [events, setEvents] = useState([]);
  useEffect(() => { api.get('/events/categories').then(r => setCats(r.data)); api.get('/events').then(r => setEvents(r.data)); }, []);
  const list = [...cats].sort((a, b) => byOrder(a.name, b.name));
  return (<>
    <PageHero eyebrow="Explore" title="Popular" accent="Categories" text="Find events that match your interests." images={BANNERS.categories} />
    <section className="bg-cream pb-20 pt-8 dark:bg-navy">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">{list.map(c => { const n = events.filter(e => e.category === c.name).length; return (
          <Link key={c._id} to={`/events?category=${c.name}`} className="group flex flex-col items-center rounded-2xl border bg-white px-4 py-9 border-gold/25 dark:border-gold/35 dark:bg-[#17223a] text-center shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-gold/60 ">
            <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-[#f6dcb4] to-[#d4a373] text-[#3b2a14] shadow-[inset_0_2px_6px_rgba(255,255,255,.5),0_8px_20px_rgba(212,163,115,.35)] transition group-hover:scale-110"><CatIcon name={c.name} size={32} /></span>
            <b className="mt-5 text-lg text-navy dark:text-white">{catLabel(c.name)}</b><span className="mt-1 text-sm text-slate-500 dark:text-white/60">{n} Event{n === 1 ? '' : 's'}</span></Link>); })}</div>
        <div className="mt-14 grid items-center gap-6 overflow-hidden rounded-3xl bg-[#0a0e17] px-8 py-10 text-white shadow-soft md:grid-cols-2 md:px-14" style={{ backgroundImage: 'radial-gradient(circle at 85% 50%, rgba(124,92,255,.35), transparent 50%)' }}>
          <div><h2 className="text-3xl font-bold leading-tight md:text-4xl">Explore Events<br />in Your Interest</h2><Link to="/events" className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#eebf8c] to-[#c9945a] px-8 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:brightness-110">Browse Now →</Link></div>
          <Headphones />
        </div>
      </div>
    </section>
  </>);
}

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BANNERS } from '../bannerImages';
import PageHero from '../components/PageHero';
import api from '../api';
import EventCard from '../components/EventCard';
import SelectMenu from '../components/SelectMenu';
import { catLabel, byOrder } from '../catIcons';
const MAXP = 5000, PAGE = 6;
// date presets -> UTC day range (events are stored as UTC-midnight dates)
const utc = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const range = w => {
  const n = new Date(), dow = n.getDay(), day = 864e5, t = utc(n); let a = t, b = t;
  if (w === 'weekend') { if (dow === 0) { a = t; b = t; } else if (dow === 6) { a = t; b = t + day; } else { a = t + (6 - dow) * day; b = a + day; } }
  else if (w === 'week') b = t + 7 * day; else if (w === 'month') b = utc(new Date(n.getFullYear(), n.getMonth() + 1, 0));
  return w ? { from: new Date(a).toISOString(), to: new Date(b + day - 1).toISOString() } : {};
};
const TABS = [['all', 'All Events'], ['weekend', 'This Weekend'], ['month', 'This Month'], ['free', 'Free Events'], ['popular', 'Popular']];
const CITIES = [['', 'Any Location'], ['Chennai', 'Chennai'], ['Bengaluru', 'Bengaluru'], ['Mumbai', 'Mumbai']];
const DATES = [['', 'Any Date'], ['today', 'Today'], ['weekend', 'This weekend'], ['week', 'Next 7 days'], ['month', 'This month']];
function PriceRange({ min, max, onChange }) {
  const pct = v => v / MAXP * 100;
  return (<div>
    <div className="dual-range relative mt-4 h-5">
      <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded bg-black/10 dark:bg-white/15" />
      <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded bg-gold" style={{ left: pct(min) + '%', right: 100 - pct(max) + '%' }} />
      <input type="range" min="0" max={MAXP} step="100" value={min} aria-label="Minimum price" onChange={e => onChange(Math.min(+e.target.value, max - 100), max)} />
      <input type="range" min="0" max={MAXP} step="100" value={max} aria-label="Maximum price" onChange={e => onChange(min, Math.max(+e.target.value, min + 100))} />
    </div>
    <div className="mt-2 flex justify-between text-xs font-semibold"><span>₹{min}</span><span>₹{max}{max >= MAXP ? '+' : ''}</span></div></div>);
}
const Check = ({ checked, onChange, children }) => <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm"><input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded accent-[#D4A373]" />{children}</label>;
export default function Events() {
  const [sp] = useSearchParams(), [cats, setCats] = useState([]), [events, setEvents] = useState([]), [page, setPage] = useState(1), [open, setOpen] = useState(false), [more, setMore] = useState(false), [loading, setLoading] = useState(true);
  const fromUrl = () => ({ q: sp.get('q') || '', cats: sp.get('category') ? [sp.get('category')] : [], city: sp.get('city') || '', when: sp.get('when') || '' });
  const base = { min: 0, max: MAXP, modes: [], tab: 'all' };
  const [f, setF] = useState({ ...base, ...fromUrl() });
  useEffect(() => { api.get('/events/categories').then(r => setCats(r.data)); }, []);
  useEffect(() => { const u = fromUrl(); setF(x => x.q === u.q && x.city === u.city && x.when === u.when && x.cats.join() === u.cats.join() ? x : { ...x, ...u }); }, [sp]);   // navbar / hero search and category links
  useEffect(() => {
    const t = setTimeout(() => {
      const when = f.tab === 'weekend' || f.tab === 'month' ? f.tab : f.when, params = { q: f.q, city: f.city, sort: f.tab === 'popular' ? 'trend' : 'date', ...range(when) };
      if (f.cats.length) params.categories = f.cats.join(',');
      if (f.modes.length) params.mode = f.modes.join(',');
      if (f.tab === 'free') params.free = true; else { if (f.min > 0) params.minPrice = f.min; if (f.max < MAXP) params.maxPrice = f.max; }
      setLoading(true); api.get('/events', { params }).then(r => { setEvents(r.data.filter(e => e.status !== 'cancelled')); setPage(1); }).finally(() => setLoading(false));
    }, 200); return () => clearTimeout(t);
  }, [f]);
  const sorted = [...cats].sort((a, b) => byOrder(a.name, b.name)), shown = more ? sorted : sorted.slice(0, 5);
  const toggle = (k, v) => setF(x => ({ ...x, [k]: x[k].includes(v) ? x[k].filter(i => i !== v) : [...x[k], v] }));
  const clear = () => setF({ ...base, q: '', cats: [], city: '', when: '' });
  const pages = Math.max(1, Math.ceil(events.length / PAGE)), slice = events.slice((page - 1) * PAGE, page * PAGE);
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter(n => Math.abs(n - page) <= 2 || n === 1 || n === pages);
  const pb = on => `flex h-10 min-w-[2.5rem] items-center justify-center rounded-xl px-3 text-sm font-semibold transition ${on ? 'bg-navy text-white dark:bg-gold dark:text-ink' : 'bg-white shadow-soft hover:text-bronze dark:bg-[#111a2c] dark:hover:text-gold'}`;
  return (<>
    <PageHero eyebrow="Discover" title="Browse" accent="Events" text="Find events that match your interests." images={BANNERS.events}>
      <label className="mt-7 flex max-w-xl items-center gap-4 rounded-full bg-white px-7 py-4 text-navy shadow-[0_18px_50px_rgba(0,0,0,.4)] dark:bg-[#111a2c] dark:text-white">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" /></svg>
        <input value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder="Search events..." aria-label="Search events" className="w-full bg-transparent text-base outline-none placeholder:text-slate-500 dark:placeholder:text-white/50" /></label>
    </PageHero>
    <section className="bg-cream pb-20 pt-8 dark:bg-navy">
      <div className="mx-auto max-w-[1320px] px-6">
        <button onClick={() => setOpen(!open)} className="mb-5 flex items-center gap-2 rounded-full border border-gold px-5 py-2.5 text-sm font-semibold text-bronze dark:text-gold lg:hidden">Filters {open ? '▴' : '▾'}</button>
        <div className="grid gap-8 lg:grid-cols-[290px_1fr]">
          <aside className={`${open ? 'block' : 'hidden'} h-fit rounded-2xl border bg-white p-6 shadow-soft border-gold/25 dark:border-gold/35 dark:bg-[#17223a] lg:block`}>
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Filters</h2><span className="text-slate-400">⌄</span></div>
            <p className="mb-1 mt-5 text-sm font-bold">Category</p>
            {shown.map(c => <Check key={c._id} checked={f.cats.includes(c.name)} onChange={() => toggle('cats', c.name)}>{catLabel(c.name)}</Check>)}
            {sorted.length > 5 && <button onClick={() => setMore(!more)} className="py-1.5 text-sm font-semibold text-bronze dark:text-gold">{more ? 'Less −' : 'More +'}</button>}
            <p className="mb-2 mt-5 text-sm font-bold">Location</p><SelectMenu variant="light" label="Location" value={f.city} onChange={v => setF({ ...f, city: v })} options={CITIES.map(([value, label]) => ({ value, label }))} />
            <p className="mb-2 mt-5 text-sm font-bold">Date</p><SelectMenu variant="light" label="Date" value={f.when} onChange={v => setF({ ...f, when: v })} options={DATES.map(([value, label]) => ({ value, label }))} />
            <p className="mt-5 text-sm font-bold">Price Range</p><PriceRange min={f.min} max={f.max} onChange={(min, max) => setF({ ...f, min, max })} />
            <p className="mb-1 mt-5 text-sm font-bold">Event Type</p>
            <Check checked={f.modes.includes('online')} onChange={() => toggle('modes', 'online')}>Online</Check><Check checked={f.modes.includes('offline')} onChange={() => toggle('modes', 'offline')}>Offline</Check>
            <button onClick={clear} className="mt-6 w-full rounded-full bg-gradient-to-r from-[#e6b583] to-[#d4a373] py-3 text-sm font-bold text-ink transition hover:brightness-110">Clear All</button>
          </aside>
          <div>
            <div className="mb-6 flex flex-wrap gap-2">{TABS.map(([k, l]) => <button key={k} onClick={() => setF({ ...f, tab: k })} className={`rounded-full px-5 py-2 text-sm font-semibold transition ${f.tab === k ? 'bg-navy text-white dark:bg-gold dark:text-ink' : 'border border-black/10 bg-white/60 hover:border-gold dark:border-white/15 dark:bg-white/5'}`}>{l}</button>)}</div>
            <p className="mb-4 text-sm text-slate-500 dark:text-white/60">{loading ? 'Searching…' : `${events.length} event${events.length === 1 ? '' : 's'} found`}</p>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{slice.map(e => <EventCard key={e._id} e={e} />)}</div>
            {!loading && !events.length && <div className="rounded-2xl border bg-white p-10 text-center shadow-soft border-gold/25 dark:border-gold/35 dark:bg-[#17223a]"><p className="font-semibold">No events match these filters</p><button onClick={clear} className="btn mt-4">Clear all filters</button></div>}
            {pages > 1 && <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className={`${pb(false)} disabled:opacity-40`}>←</button>
              {nums.map((n, i) => <span key={n} className="flex items-center gap-2">{i > 0 && n - nums[i - 1] > 1 && <span>…</span>}<button onClick={() => setPage(n)} aria-current={n === page} className={pb(n === page)}>{n}</button></span>)}
              <button disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next page" className={`${pb(false)} disabled:opacity-40`}>→</button></nav>}
          </div>
        </div>
      </div>
    </section>
  </>);
}

import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { fmtDate } from '../components/EventCard';
export default function Planner() {
  const [cats, setCats] = useState([]), [f, setF] = useState({ prompt: '', interests: [], budget: 1000, city: '', from: '', to: '' }), [res, setRes] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/events/categories').then(r => setCats(r.data)); }, []);
  const tog = c => setF({ ...f, interests: f.interests.includes(c) ? f.interests.filter(x => x !== c) : [...f.interests, c] });
  const go = async e => { e.preventDefault(); setBusy(true); try { setRes((await api.post('/planner', f)).data); } finally { setBusy(false); } };
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="AI Event Planner" title="Plan Your" accent="Events" text="Tell us what you love. We’ll plan it." images={BANNERS.planner} />
      <div className="mx-auto max-w-[1000px] px-6 pb-16 pt-8">
      <form onSubmit={go} className="rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none space-y-4 p-6 md:p-8">
        <textarea className="inp" rows="2" placeholder='e.g. "I have ₹1000 and want a fun weekend with friends"' value={f.prompt} onChange={e => setF({ ...f, prompt: e.target.value })} />
        <div className="flex flex-wrap gap-2">{cats.map(c => <button type="button" key={c._id} onClick={() => tog(c.name)} className={`rounded-full border px-4 py-1.5 text-sm ${f.interests.includes(c.name) ? 'border-gold bg-gold text-ink' : 'border-black/15 dark:border-white/20'}`}>{c.name}</button>)}</div>
        <div className="grid gap-3 sm:grid-cols-4">
          <input className="inp" type="number" min="0" placeholder="Budget ₹" value={f.budget} onChange={e => setF({ ...f, budget: e.target.value })} />
          <select className="inp" value={f.city} onChange={e => setF({ ...f, city: e.target.value })}><option value="">Any city</option><option>Chennai</option><option>Bengaluru</option><option>Mumbai</option></select>
          <input className="inp" type="date" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} /><input className="inp" type="date" value={f.to} onChange={e => setF({ ...f, to: e.target.value })} />
        </div>
        <button className="btn" disabled={busy}>{busy ? 'Planning…' : 'Plan my events'}</button>
      </form>
      {res && <div className="mt-8"><div className="mb-4 flex items-center gap-3"><h2 className="text-xl font-bold">Your plan · ₹{res.total}</h2><span className="rounded-full bg-gold/20 px-3 py-0.5 text-xs">{res.mode === 'ai' ? 'AI-powered' : 'Smart matching'}</span></div>
        <p className="mb-5 text-slate-600 dark:text-mute">{res.summary}</p>
        <div className="space-y-4">{res.plan.map(e => <Link key={e._id} to={`/events/${e._id}`} className="card flex items-center gap-4 p-3"><img src={e.image} alt={e.title} className="h-20 w-28 rounded-2xl object-cover" /><div className="flex-1"><b>{e.title}</b><p className="text-xs text-slate-500 dark:text-mute">{fmtDate(e.date)} · {e.time} · {e.city}</p></div><b className="text-bronze dark:text-gold">{e.price ? `₹${e.price}` : 'Free'}</b></Link>)}</div>
        {res.options?.length > 0 && <><h2 className="mb-4 mt-10 text-xl font-bold">All events within ₹{res.budget} ({res.options.length})</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{res.options.map(e => <Link key={e._id} to={`/events/${e._id}`} className="card flex min-w-0 items-center gap-3 p-3"><img src={e.image} alt={e.title} className="h-16 w-20 shrink-0 rounded-xl object-cover" /><div className="min-w-0 flex-1"><b className="block text-sm">{e.title}</b><p className="text-xs text-slate-500 dark:text-mute">{fmtDate(e.date)} · {e.city}</p></div><b className="shrink-0 text-sm text-bronze dark:text-gold">{e.price ? '₹' + e.price : 'Free'}</b></Link>)}</div></>}</div>}
      </div>
    </div>
  );
}

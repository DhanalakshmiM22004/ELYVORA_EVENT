import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const parts = d => ({ day: new Date(d).toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'UTC' }), mon: new Date(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase() });
export const ratingText = r => !r?.count ? 'New' : `${r.avg} (${r.count >= 1000 ? (r.count / 1000).toFixed(1).replace('.0', '') + 'K' : r.count})`;
// Event card: photo with date badge + heart, title, price, rating and Book Now
export default function EventCard({ e }) {
  const { user, toggleSave } = useAuth(), nav = useNavigate(), d = parts(e.date), saved = user?.saved?.includes(e._id);
  return (
    <article className="group overflow-hidden rounded-2xl border border-black/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-gold/60 dark:border-white/10 dark:bg-[#111a2c]">
      <div className="relative h-48 overflow-hidden bg-ink">
        <Link to={`/events/${e._id}`}><img src={e.image} alt={e.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" /></Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-ink/20" />
        <div className="absolute left-3 top-3 rounded-xl bg-[#0b1220]/85 px-3 py-1.5 text-center text-white backdrop-blur"><b className="block text-xl leading-none">{d.day}</b><span className="text-[10px] font-semibold tracking-widest text-gold">{d.mon}</span></div>
        <button onClick={() => user ? toggleSave(e._id) : nav('/login')} aria-label="Save event" className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:scale-110 dark:bg-[#0b1220]/80 ${saved ? 'text-red-500' : 'text-navy dark:text-white'}`}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg></button>
      </div>
      <div className="p-4">
        <h3 className="font-bold leading-snug text-navy dark:text-white"><Link to={`/events/${e._id}`}>{e.title}</Link></h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-white/60">{e.venue ? `${e.venue}, ` : ''}{e.city}</p>
        <p className="mt-2 text-lg font-bold text-navy dark:text-white">{e.price ? `₹${e.price.toLocaleString('en-IN')}` : 'Free'}</p>
        <div className="mt-1 flex items-center justify-between text-xs"><span className="text-slate-600 dark:text-white/70"><span className="text-gold">★</span> {ratingText(e.rating)}</span>
          <Link to={`/events/${e._id}`} className="font-bold text-navy transition hover:text-bronze dark:text-gold dark:hover:text-goldh">Book Now →</Link></div>
      </div>
    </article>
  );
}

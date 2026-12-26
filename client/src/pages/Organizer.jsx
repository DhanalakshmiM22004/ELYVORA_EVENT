import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { fmtDate } from '../components/EventCard';
import SelectMenu from '../components/SelectMenu';
const blank = { title: '', category: 'Music', city: 'Chennai', mode: 'offline', venue: '', date: '', time: '7:00 PM', price: 0, image: '', description: '', outdoor: false, cancelHours: 48 };
const MUTED = 'text-slate-500 dark:text-white/60';
const Field = ({ label, children, className = '' }) => <div className={className}><span className="mb-1.5 block text-sm font-medium">{label}</span>{children}</div>;
// Organizer dashboard + "Create event" form (follows the light / dark theme)
export default function Organizer() {
  const { user } = useAuth(), [list, setList] = useState([]), [cats, setCats] = useState([]), [f, setF] = useState(blank), [u, setU] = useState({}), [msg, setMsg] = useState(null);
  const load = () => api.get('/events/organizer/mine').then(r => setList(r.data)).catch(() => {});
  useEffect(() => { if (user) { load(); api.get('/events/categories').then(r => setCats(r.data)); } }, [user]);
  if (!localStorage.getItem('ely_token')) return <Navigate to="/login" />;
  if (user && !['organizer', 'admin'].includes(user.role)) return <div className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-2xl font-bold">Organizer access only</h1><p className={`mt-2 ${MUTED}`}>Create an organizer account to publish events.</p><Link to="/register" className="btn mt-6">Register as organizer</Link></div>;
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const say = (text, ok = true) => setMsg({ text, ok });
  const create = async e => { e.preventDefault(); try { await api.post('/events', { ...f, price: +f.price, cancelHours: +f.cancelHours }); setF(blank); say('Event created ✓ — it is now live on ELYVORA.'); load(); } catch (x) { say(x.response?.data?.message || 'Could not create the event', false); } };
  const post = async id => { try { await api.post(`/events/${id}/updates`, { type: 'announcement', ...u[id] }); setU({ ...u, [id]: {} }); say('Update sent to all attendees ✓'); load(); } catch (x) { say(x.response?.data?.message || 'Error', false); } };
  const cancel = async ev => { if (confirm(`Cancel "${ev.title}"? All attendees are refunded in full and notified.`)) { await api.post(`/events/${ev._id}/cancel`); say('Event cancelled and refunds issued'); load(); } };
  const up = (id, k) => e => setU({ ...u, [id]: { ...u[id], [k]: e.target.value } });
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-white md:p-10" style={{ backgroundImage: 'radial-gradient(circle at 90% 0%, rgba(212,163,115,.3), transparent 55%)' }}>
        <p className="label !text-gold">Organizer</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold md:text-4xl">Create &amp; manage events</h1><p className="mt-1 text-sm text-white/70">Publish events, send live updates and scan tickets at the door.</p></div><Link to="/scan" className="btn">Scan tickets</Link></div>
      </div>
      {msg && <p className={`mt-6 rounded-2xl p-4 text-sm font-medium ${msg.ok ? 'bg-gold/15' : 'bg-red-500/15 text-red-500'}`}>{msg.text}</p>}
      <form onSubmit={create} className="card mt-8 grid gap-4 p-6 hover:!translate-y-0 md:grid-cols-3 md:p-8">
        <h2 className="text-xl font-bold md:col-span-3">Create a new event</h2>
        <Field label="Event title" className="md:col-span-2"><input className="inp" placeholder="e.g. Summer Music Festival" required value={f.title} onChange={set('title')} /></Field>
        <Field label="Category"><SelectMenu variant="light" label="Category" value={f.category} onChange={v => setF({ ...f, category: v })} options={cats.map(c => ({ value: c.name, label: c.name }))} /></Field>
        <Field label="City"><SelectMenu variant="light" label="City" value={f.city} onChange={v => setF({ ...f, city: v })} options={['Chennai', 'Bengaluru', 'Mumbai'].map(c => ({ value: c, label: c }))} /></Field>
        <Field label="Event type"><SelectMenu variant="light" label="Event type" value={f.mode} onChange={v => setF({ ...f, mode: v })} options={[{ value: 'offline', label: 'Offline (in person)' }, { value: 'online', label: 'Online' }]} /></Field>
        <Field label="Venue"><input className="inp" placeholder="Venue name" required value={f.venue} onChange={set('venue')} /></Field>
        <Field label="Date"><input className="inp" type="date" required value={f.date} onChange={set('date')} /></Field>
        <Field label="Start time"><input className="inp" placeholder="7:00 PM" value={f.time} onChange={set('time')} /></Field>
        <Field label="Base ticket price (₹)"><input className="inp" type="number" min="0" value={f.price} onChange={set('price')} /></Field>
        <Field label="Free cancellation (hours before)"><input className="inp" type="number" min="0" value={f.cancelHours} onChange={set('cancelHours')} /></Field>
        <Field label="Image URL"><input className="inp" placeholder="https://…" value={f.image} onChange={set('image')} /></Field>
        <Field label="Description" className="md:col-span-3"><textarea className="inp" rows="3" placeholder="Tell people what to expect" value={f.description} onChange={set('description')} /></Field>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" className="accent-[#D4A373]" checked={f.outdoor} onChange={set('outdoor')} /> Outdoor event (send weather alerts)</label>
        <button className="btn md:col-start-3">Publish event</button>
      </form>
      <h2 className="mb-4 mt-12 text-xl font-bold">Your events</h2>
      {!list.length && <p className={MUTED}>No events yet — create your first one above.</p>}
      <div className="space-y-5">{list.map(ev => (
        <div key={ev._id} className="card p-5 hover:!translate-y-0 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><b className="text-lg">{ev.title}</b> {ev.status === 'cancelled' && <span className="ml-2 rounded-full bg-red-500/15 px-3 py-0.5 text-xs font-semibold text-red-500">CANCELLED</span>}<p className={`text-xs ${MUTED}`}>{fmtDate(ev.date)} · {ev.time} · {ev.venue}, {ev.city}</p></div>
            <div className="flex flex-wrap gap-2 text-xs font-medium">{[[ev.bookings, 'tickets sold'], [ev.checkedIn, 'checked in'], ['₹' + ev.revenue.toLocaleString('en-IN'), 'revenue']].map(([n, l]) => <span key={l} className="rounded-full bg-gold/15 px-3 py-1.5"><b>{n}</b> {l}</span>)}</div></div>
          {ev.status !== 'cancelled' && <div className="mt-4 grid gap-2 md:grid-cols-5">
            <input className="inp md:col-span-2" placeholder="Message to all attendees" value={u[ev._id]?.message || ''} onChange={up(ev._id, 'message')} />
            <input className="inp" placeholder="New venue (optional)" value={u[ev._id]?.venue || ''} onChange={up(ev._id, 'venue')} /><input className="inp" placeholder="New time (optional)" value={u[ev._id]?.time || ''} onChange={up(ev._id, 'time')} />
            <div className="flex gap-2"><button className="btn !px-5 !py-2 !text-sm" onClick={() => post(ev._id)}>Send update</button><button className="rounded-full border border-red-400 px-4 text-sm text-red-500 transition hover:bg-red-500/10" onClick={() => cancel(ev)}>Cancel</button></div></div>}
        </div>))}</div>
    </div>
  );
}

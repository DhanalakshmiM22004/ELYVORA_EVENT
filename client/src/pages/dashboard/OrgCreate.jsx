import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import SelectMenu from '../../components/SelectMenu';
import { PageTitle } from '../../components/charts';
const blank = { title: '', category: 'Music', city: 'Chennai', mode: 'offline', venue: '', date: '', time: '7:00 PM', price: 0, image: '', description: '', outdoor: false, cancelHours: 48 };
const Field = ({ label, children, className = '' }) => <div className={className}><span className="mb-1.5 block text-sm font-medium">{label}</span>{children}</div>;
export default function OrgCreate() {
  const [cats, setCats] = useState([]), [f, setF] = useState(blank), [msg, setMsg] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/events/categories').then(r => setCats(r.data)); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const create = async e => { e.preventDefault(); setBusy(true); try { await api.post('/events', { ...f, price: +f.price, cancelHours: +f.cancelHours }); setF(blank); setMsg({ ok: true, text: 'Event published ✓ It is now live on ELYVORA.' }); } catch (x) { setMsg({ text: x.response?.data?.message || 'Could not create the event' }); } finally { setBusy(false); } };
  return (<>
    <PageTitle title="Create Event" sub="Publish a new event in a few minutes." />
    {msg && <p className={`mb-6 rounded-2xl p-4 text-sm font-medium ${msg.ok ? 'bg-gold/15' : 'bg-red-500/15 text-red-500'}`}>{msg.text} {msg.ok && <Link to="/dashboard/events" className="ml-2 font-bold text-bronze underline dark:text-gold">View My Events →</Link>}</p>}
    <form onSubmit={create} className="grid gap-4 rounded-2xl border border-black/5 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#111a2c] md:grid-cols-3 md:p-8">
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
      <button disabled={busy} className="btn md:col-start-3 disabled:opacity-60">{busy ? 'Publishing…' : 'Publish event'}</button>
    </form>
  </>);
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { fmtDate } from '../../components/EventCard';
import { PageTitle, inr } from '../../components/charts';
export default function OrgEvents() {
  const { user } = useAuth(), admin = user.role === 'admin', [list, setList] = useState(null), [u, setU] = useState({}), [msg, setMsg] = useState(null);
  const load = () => api.get('/events/organizer/mine').then(r => setList(r.data)).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  const say = (text, ok = true) => setMsg({ text, ok });
  const post = async id => { try { await api.post(`/events/${id}/updates`, { type: 'announcement', ...u[id] }); setU({ ...u, [id]: {} }); say('Update sent to all attendees ✓'); load(); } catch (x) { say(x.response?.data?.message || 'Error', false); } };
  const cancel = async ev => { if (confirm(`Cancel "${ev.title}"? All attendees are refunded in full and notified.`)) { await api.post(`/events/${ev._id}/cancel`); say('Event cancelled and refunds issued'); load(); } };
  const up = (id, k) => e => setU({ ...u, [id]: { ...u[id], [k]: e.target.value } });
  return (<>
    <PageTitle title={admin ? 'All Events' : 'My Events'} sub="Send live updates, track sales and cancel if needed." right={<div className="flex gap-3"><Link to="/dashboard/create" className="btn !py-2.5">Create Event</Link><Link to="/scan" className="inline-flex items-center rounded-full border border-gold px-5 py-2.5 text-sm font-semibold text-bronze dark:text-gold">Scan Tickets</Link></div>} />
    {msg && <p className={`mb-5 rounded-2xl p-4 text-sm font-medium ${msg.ok ? 'bg-gold/15' : 'bg-red-500/15 text-red-500'}`}>{msg.text}</p>}
    {list === null && <p className="text-slate-500">Loading…</p>}
    {list && !list.length && <div className="rounded-2xl bg-white p-10 text-center shadow-soft dark:bg-[#111a2c]"><p className="font-semibold">No events yet</p><Link to="/dashboard/create" className="btn mt-4">Create your first event</Link></div>}
    <div className="space-y-5">{(list || []).map(ev => (
      <div key={ev._id} className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#111a2c] md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><Link to={`/events/${ev._id}`} className="text-lg font-bold hover:text-bronze dark:hover:text-gold">{ev.title}</Link> {ev.status === 'cancelled' && <span className="ml-2 rounded-full bg-red-500/15 px-3 py-0.5 text-xs font-semibold text-red-500">CANCELLED</span>}<p className="text-xs text-slate-500 dark:text-white/60">{fmtDate(ev.date)} · {ev.time} · {ev.venue}, {ev.city}</p></div>
          <div className="flex flex-wrap gap-2 text-xs font-medium">{[[ev.bookings, 'tickets sold'], [ev.checkedIn, 'checked in'], [inr(ev.revenue), 'revenue']].map(([n, l]) => <span key={l} className="rounded-full bg-gold/15 px-3 py-1.5"><b>{n}</b> {l}</span>)}</div></div>
        {ev.status !== 'cancelled' && <div className="mt-4 grid gap-2 md:grid-cols-5">
          <input className="inp md:col-span-2" placeholder="Message to all attendees" value={u[ev._id]?.message || ''} onChange={up(ev._id, 'message')} />
          <input className="inp" placeholder="New venue (optional)" value={u[ev._id]?.venue || ''} onChange={up(ev._id, 'venue')} /><input className="inp" placeholder="New time (optional)" value={u[ev._id]?.time || ''} onChange={up(ev._id, 'time')} />
          <div className="flex gap-2"><button className="btn !px-5 !py-2 !text-sm" onClick={() => post(ev._id)}>Send update</button><button className="rounded-full border border-red-400 px-4 text-sm text-red-500 transition hover:bg-red-500/10" onClick={() => cancel(ev)}>Cancel</button></div></div>}
      </div>))}</div>
  </>);
}

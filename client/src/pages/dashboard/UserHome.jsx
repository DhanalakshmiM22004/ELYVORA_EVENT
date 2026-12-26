import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { startAt } from '../../lib';
import { Stat, Panel, PageTitle } from '../../components/charts';
const when = e => `${new Date(e.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })} • ${e.time}`;
export default function UserHome() {
  const { user } = useAuth(), [bk, setBk] = useState(null), [unread, setUnread] = useState(0);
  useEffect(() => { api.get('/bookings/mine').then(r => setBk(r.data.filter(b => b.status !== 'cancelled' && b.event))).catch(() => setBk([])); api.get('/notifications').then(r => setUnread(r.data.unread)).catch(() => {}); }, []);
  const upcoming = (bk || []).filter(b => startAt(b.event) >= new Date()).sort((a, b) => startAt(a.event) - startAt(b.event));
  return (<>
    <PageTitle title={`Welcome Back, ${(user.name || '').split(' ')[0]}!`} sub="Here's what's happening with your events." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat icon="ticket" value={upcoming.length} label="Upcoming Events" to="/dashboard/calendar" /><Stat icon="cal" value={(bk || []).length} label="Total Bookings" to="/dashboard/bookings" />
      <Stat icon="heart" value={user.saved?.length || 0} label="Saved Events" to="/dashboard/saved" /><Stat icon="bell" value={unread} label="Notifications" to="/dashboard/notifications" /></div>
    <Panel title="Upcoming Events" className="mt-8" right={<Link to="/dashboard/bookings" className="text-sm font-semibold text-bronze dark:text-gold">View All →</Link>}>
      {bk === null && <p className="text-sm text-slate-500">Loading…</p>}
      <div className="divide-y divide-black/5 dark:divide-white/10">{upcoming.slice(0, 4).map(b => (
        <div key={b._id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"><img src={b.event.image} alt={b.event.title} className="h-14 w-20 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1"><b className="block truncate">{b.event.title}</b><span className="text-sm text-slate-600 dark:text-white/65">{when(b.event)}</span></div>
          <Link to={`/events/${b.event._id}`} className="shrink-0 rounded-full border border-gold px-5 py-2 text-xs font-semibold text-bronze transition hover:bg-gold hover:text-ink dark:text-gold dark:hover:text-ink">View Details →</Link></div>))}</div>
      {bk && !upcoming.length && <div className="py-6 text-center"><p className="font-semibold">No upcoming events yet</p><p className="mt-1 text-sm text-slate-600 dark:text-white/65">Book an event and it will show up here.</p><Link to="/events" className="btn mt-4">Explore events</Link></div>}
    </Panel>
  </>);
}

import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { ago } from '../lib';
import NotifIcon, { BellIcon } from '../components/NotifIcon';
const GROUPS = { All: null, Unread: 'unread', Bookings: ['booking', 'ticket', 'cancellation', 'checkin'], Payments: ['payment_success', 'payment_failed', 'refund'], Reminders: ['reminder', 'upcoming'], Updates: ['event_update', 'announcement', 'weather', 'registration'] };
const day = d => { const x = new Date(d), t = new Date(); t.setHours(0, 0, 0, 0); const diff = Math.floor((t - new Date(x).setHours(0, 0, 0, 0)) / 864e5); return diff <= 0 ? 'Today' : diff === 1 ? 'Yesterday' : 'Earlier'; };
export default function Notifications() {
  const nav = useNavigate(), [d, setD] = useState({ items: [], unread: 0 }), [tab, setTab] = useState('All');
  const load = () => api.get('/notifications').then(r => setD(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);
  const open = async n => { if (!n.read) { await api.post(`/notifications/${n._id}/read`).catch(() => {}); load(); } if (n.link) nav(n.link); };
  const readAll = async () => { await api.post('/notifications/read-all'); load(); };
  const g = GROUPS[tab], items = d.items.filter(n => !g || (g === 'unread' ? !n.read : g.includes(n.type)));
  const groups = ['Today', 'Yesterday', 'Earlier'].map(k => [k, items.filter(n => day(n.createdAt) === k)]).filter(([, l]) => l.length);
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Inbox" title="Your" accent="Notifications" text={d.unread ? `${d.unread} unread message${d.unread > 1 ? 's' : ''}` : "You're all caught up"} images={BANNERS.notifications} />
      <div className="mx-auto min-h-[40vh] max-w-[900px] px-6 pb-16 pt-4">
      {d.unread > 0 && <div className="text-right"><button onClick={readAll} className="btn-o !px-5 !py-2 !text-xs !text-navy dark:!text-white">Mark all as read</button></div>}
      <div className="mt-6 flex flex-wrap gap-2">{Object.keys(GROUPS).map(k => <button key={k} onClick={() => setTab(k)} className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${tab === k ? 'border-gold bg-gold text-ink' : 'border-black/10 hover:border-gold dark:border-white/15'}`}>{k}{k === 'Unread' && d.unread > 0 ? ` (${d.unread})` : ''}</button>)}</div>
      {groups.map(([k, list]) => <div key={k} className="mt-8"><p className="label mb-3">{k}</p>
        <div className="space-y-3">{list.map(n => (
          <div key={n._id} onClick={() => open(n)} className={`card group relative flex cursor-pointer gap-4 p-4 pl-5 hover:!translate-y-[-3px] ${n.read ? 'opacity-75' : 'ring-1 ring-gold/40'}`}>
            {!n.read && <span className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-gold to-goldh" />}
            <NotifIcon type={n.type} />
            <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><b className="text-sm">{n.title}</b><span className="shrink-0 text-[11px] text-slate-500 dark:text-mute">{ago(n.createdAt)}</span></div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-mute">{n.message}</p>
              {n.link && <span className="mt-2 inline-block text-xs font-semibold text-bronze transition group-hover:translate-x-1 dark:text-gold">View details →</span>}</div>
            {!n.read && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-gold" />}
          </div>))}</div></div>)}
      {!items.length && <div className="mt-16 text-center"><span className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gold/10 text-gold ring-1 ring-gold/30"><BellIcon size={32} /></span><p className="font-semibold">Nothing here</p><p className="text-sm text-slate-500 dark:text-mute">New booking, payment and event updates will appear here.</p><Link to="/events" className="btn mt-6">Explore events</Link></div>}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import api from '../api';
import { ago } from '../lib';
const LABEL = { schedule: 'Schedule change', venue: 'Venue change', announcement: 'Announcement', cancelled: 'Cancelled' };
export default function LiveUpdates({ event }) {
  const [list, setList] = useState([...(event.updates || [])].reverse());
  useEffect(() => { const es = new EventSource(`${api.defaults.baseURL}/events/${event._id}/stream`); es.onmessage = m => setList(l => [JSON.parse(m.data), ...l]); return () => es.close(); }, [event._id]);
  if (!list.length) return null;
  return (
    <div className="rounded-3xl border border-gold/40 bg-gold/10 p-5"><p className="label mb-2">● Live updates</p>
      {list.slice(0, 5).map((u, i) => <div key={i} className="border-b border-gold/20 py-2 text-sm last:border-0"><b className="text-bronze dark:text-goldh">{LABEL[u.type] || 'Update'}</b> <span className="text-xs text-slate-500">{ago(u.createdAt)}</span><br />{u.message}</div>)}
    </div>
  );
}

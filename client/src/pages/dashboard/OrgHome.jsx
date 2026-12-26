import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import SelectMenu from '../../components/SelectMenu';
import DataTable, { Badge } from '../../components/DataTable';
import { Stat, Panel, PageTitle, LineChart, compact, inr } from '../../components/charts';
export const RANGES = [{ value: 'week', label: 'This Week' }, { value: 'month', label: 'This Month' }, { value: 'year', label: 'This Year' }];
export const RangeSelect = ({ value, onChange }) => <div className="w-40"><SelectMenu variant="light" label="Range" value={value} onChange={onChange} options={RANGES} /></div>;
export const useOverview = (url, range) => { const [d, setD] = useState(null); useEffect(() => { setD(null); api.get(url, { params: { range } }).then(r => setD(r.data)).catch(() => setD({ stats: {}, series: [], perEvent: [] })); }, [url, range]); return d; };
export default function OrgHome() {
  const [range, setRange] = useState('month'), d = useOverview('/dashboard/organizer', range), s = d?.stats || {};
  const top = [...(d?.perEvent || [])].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  return (<>
    <PageTitle title="Organizer Dashboard" sub="Track your events and performance." right={<div className="flex gap-3"><Link to="/dashboard/create" className="btn !py-2.5">Create Event</Link><Link to="/scan" className="inline-flex items-center rounded-full border border-gold px-5 py-2.5 text-sm font-semibold text-bronze dark:text-gold">Scan Tickets</Link></div>} />
    <div className="grid gap-4 sm:grid-cols-3"><Stat icon="cal" value={compact(s.events || 0)} label="Total Events" to="/dashboard/events" /><Stat icon="users" value={compact(s.attendees || 0)} label="Total Attendees" to="/dashboard/attendees" /><Stat icon="rupee" value={compact(s.revenue || 0, true)} label="Revenue" to="/dashboard/revenue" /></div>
    <Panel title="Revenue Overview" className="mt-8" right={<RangeSelect value={range} onChange={setRange} />}>{d ? <LineChart data={d.series.map(x => ({ label: x.label, value: x.revenue }))} /> : <p className="py-16 text-center text-slate-500">Loading…</p>}</Panel>
    <h2 className="mb-4 mt-10 text-lg font-bold">Top events</h2>
    <DataTable cols={[{ h: 'Event', r: e => <Link to={`/events/${e._id}`} className="font-semibold hover:text-bronze dark:hover:text-gold">{e.title}</Link> }, { h: 'Tickets sold', r: e => e.tickets }, { h: 'Revenue', r: e => inr(e.revenue) }, { h: 'Status', r: e => <Badge tone={e.status === 'cancelled' ? 'red' : 'green'}>{e.status || 'active'}</Badge> }]} rows={top} empty="Create your first event to see performance here." />
  </>);
}

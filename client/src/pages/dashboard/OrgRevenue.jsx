import { useState } from 'react';
import DataTable from '../../components/DataTable';
import { Stat, Panel, PageTitle, LineChart, compact, inr } from '../../components/charts';
import { RangeSelect, useOverview } from './OrgHome';
export default function OrgRevenue() {
  const [range, setRange] = useState('month'), d = useOverview('/dashboard/organizer', range), s = d?.stats || {};
  const per = [...(d?.perEvent || [])].sort((a, b) => b.revenue - a.revenue);
  return (<>
    <PageTitle title="Revenue" sub="Ticket sales over time (booking fees are not included)." />
    <div className="grid gap-4 sm:grid-cols-3"><Stat icon="rupee" value={compact(s.revenue || 0, true)} label="Total Revenue" /><Stat icon="ticket" value={compact(s.attendees || 0)} label="Tickets Sold" /><Stat icon="users" value={compact(s.checkedIn || 0)} label="Checked In" /></div>
    <Panel title="Revenue Overview" className="mt-8" right={<RangeSelect value={range} onChange={setRange} />}>{d ? <LineChart data={d.series.map(x => ({ label: x.label, value: x.revenue }))} /> : <p className="py-16 text-center text-slate-500">Loading…</p>}</Panel>
    <h2 className="mb-4 mt-10 text-lg font-bold">Revenue by event</h2>
    <DataTable cols={[{ h: 'Event', r: e => <b>{e.title}</b> }, { h: 'Tickets', r: e => e.tickets }, { h: 'Revenue', r: e => inr(e.revenue) }]} rows={per} empty="No sales yet." />
  </>);
}

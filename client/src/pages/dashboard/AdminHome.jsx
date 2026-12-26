import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Stat, Panel, PageTitle, BarChart, compact } from '../../components/charts';
import { RangeSelect, useOverview } from './OrgHome';
export default function AdminHome() {
  const [range, setRange] = useState('month'), d = useOverview('/dashboard/admin', range), s = d?.stats || {};
  return (<>
    <PageTitle title="Admin Dashboard" sub="Manage the platform efficiently." />
    {s.pendingRefunds > 0 && <Link to="/dashboard/payments" className="mb-6 flex items-center justify-between rounded-2xl border border-gold/40 bg-gold/10 px-5 py-3 text-sm font-semibold"><span>{s.pendingRefunds} refund request{s.pendingRefunds > 1 ? 's' : ''} waiting for approval</span><span className="text-bronze dark:text-gold">Review →</span></Link>}
    <div className="grid gap-4 sm:grid-cols-3"><Stat icon="users" value={compact(s.users || 0)} label="Total Users" to="/dashboard/users" /><Stat icon="cal" value={compact(s.events || 0)} label="Total Events" to="/dashboard/events" /><Stat icon="rupee" value={compact(s.revenue || 0, true)} label="Total Revenue" to="/dashboard/payments" /></div>
    <div className="mt-4 grid gap-4 sm:grid-cols-2"><Stat icon="briefcase" value={compact(s.organizers || 0)} label="Organizers" to="/dashboard/organizers" /><Stat icon="ticket" value={compact(s.bookings || 0)} label="Total Bookings" to="/dashboard/bookings" /></div>
    <Panel title="Platform Analytics" className="mt-8" right={<RangeSelect value={range} onChange={setRange} />}>{d ? <BarChart data={d.series.map(x => ({ label: x.label, users: x.users, bookings: x.bookings }))} series={[{ key: 'users', label: 'New users', color: '#F4A259' }, { key: 'bookings', label: 'Bookings', color: '#6C63FF' }]} /> : <p className="py-16 text-center text-slate-500">Loading…</p>}</Panel>
  </>);
}

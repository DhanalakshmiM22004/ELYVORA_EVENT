import { useEffect, useState } from 'react';
import api from '../../api';
import DataTable from '../../components/DataTable';
import { Panel, PageTitle, inr } from '../../components/charts';
import { downloadCSV, itemsText } from '../../lib';
const fmt = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
// Event performance table + CSV downloads (organizer: own events, admin: platform-wide)
export default function Reports({ role }) {
  const [d, setD] = useState(null), [busy, setBusy] = useState('');
  useEffect(() => { api.get('/dashboard/organizer', { params: { range: 'year' } }).then(r => setD(r.data)).catch(() => setD({ perEvent: [], stats: {} })); }, []);
  const per = d?.perEvent || [], pct = e => e.tickets ? Math.round(e.checkedIn / e.tickets * 100) + '%' : '—';
  const get = async (name, url, map) => { setBusy(name); try { const { data } = await api.get(url); downloadCSV(name, map(data)); } finally { setBusy(''); } };
  const btn = 'inline-flex items-center rounded-full border border-gold px-5 py-2.5 text-sm font-semibold text-bronze transition hover:bg-gold hover:text-ink disabled:opacity-50 dark:text-gold dark:hover:text-ink';
  return (<>
    <PageTitle title="Reports" sub={role === 'admin' ? 'Platform-wide performance and data exports.' : 'Performance of your events and data exports.'} />
    <Panel title="Download data" className="mb-8"><div className="flex flex-wrap gap-3">
      <button className={btn} disabled={!per.length} onClick={() => downloadCSV('events-report.csv', [['Event', 'Date', 'City', 'Status', 'Tickets sold', 'Revenue', 'Checked in', 'Check-in rate'], ...per.map(e => [e.title, fmt(e.date), e.city, e.status || 'active', e.tickets, e.revenue, e.checkedIn, pct(e)])])}>Events report (CSV)</button>
      <button className={btn} disabled={busy === 'bookings-report.csv'} onClick={() => get('bookings-report.csv', '/dashboard/bookings', rows => [['Booking ID', 'Event', 'Attendee', 'Email', 'Tickets', 'Amount', 'Status'], ...rows.map(b => [b.bookingId, b.event?.title, b.attendee, b.email, itemsText(b), b.total, b.status])])}>Bookings report (CSV)</button>
      {role === 'admin' && <button className={btn} disabled={busy === 'users-report.csv'} onClick={() => get('users-report.csv', '/dashboard/admin/users', rows => [['Name', 'Email', 'Role', 'Joined'], ...rows.map(u => [u.name, u.email, u.role, fmt(u.createdAt)])])}>Users report (CSV)</button>}</div></Panel>
    <h2 className="mb-4 text-lg font-bold">Event performance</h2>
    {d === null ? <p className="text-slate-500">Loading…</p> : <DataTable cols={[{ h: 'Event', r: e => <b>{e.title}</b> }, { h: 'Date', r: e => fmt(e.date) }, { h: 'Tickets sold', r: e => e.tickets }, { h: 'Revenue', r: e => inr(e.revenue) }, { h: 'Check-in rate', r: pct }]} rows={per} empty="No events yet." />}
  </>);
}

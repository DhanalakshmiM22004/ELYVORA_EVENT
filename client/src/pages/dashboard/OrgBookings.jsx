import { useEffect, useMemo, useState } from 'react';
import api from '../../api';
import SelectMenu from '../../components/SelectMenu';
import DataTable, { Badge } from '../../components/DataTable';
import { PageTitle, inr } from '../../components/charts';
import { downloadCSV, itemsText } from '../../lib';
const day = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
// mode 'bookings' = every booking for my events; mode 'attendees' = one row per person (booker + guests)
export default function OrgBookings({ mode = 'bookings' }) {
  const [rows, setRows] = useState(null), [q, setQ] = useState(''), [ev, setEv] = useState('');
  useEffect(() => { api.get('/dashboard/bookings').then(r => setRows(r.data)).catch(() => setRows([])); }, []);
  const titles = useMemo(() => [...new Set((rows || []).map(b => b.event?.title).filter(Boolean))], [rows]);
  const list = (rows || []).filter(b => (!ev || b.event?.title === ev) && (!q || [b.bookingId, b.attendee, b.email, b.user?.name, b.event?.title].join(' ').toLowerCase().includes(q.toLowerCase())));
  const people = list.filter(b => b.status !== 'cancelled').flatMap(b => [{ _id: b._id, name: b.attendee, email: b.email, phone: b.phone, event: b.event?.title, ticket: itemsText(b), booking: b.bookingId, checkedIn: b.checkedIn }, ...(b.guests || []).map((g, i) => ({ _id: b._id + 'g' + i, name: g, email: '—', phone: '—', event: b.event?.title, ticket: 'Guest of ' + b.attendee, booking: b.bookingId, checkedIn: b.checkedIn }))]);
  const att = mode === 'attendees', status = b => b.status === 'cancelled' ? <Badge tone="red">cancelled</Badge> : b.checkedIn ? <Badge tone="green">checked in</Badge> : <Badge>confirmed</Badge>;
  const csv = () => att ? downloadCSV('attendees.csv', [['Name', 'Email', 'Phone', 'Event', 'Ticket', 'Booking ID', 'Checked in'], ...people.map(p => [p.name, p.email, p.phone, p.event, p.ticket, p.booking, p.checkedIn ? 'Yes' : 'No'])])
    : downloadCSV('bookings.csv', [['Booking ID', 'Event', 'Attendee', 'Email', 'Phone', 'Tickets', 'Amount', 'Status', 'Booked on'], ...list.map(b => [b.bookingId, b.event?.title, b.attendee, b.email, b.phone, itemsText(b), b.total, b.status, day(b.createdAt)])]);
  return (<>
    <PageTitle title={att ? 'Attendees' : 'Bookings'} sub={att ? 'Everyone coming to your events.' : 'All bookings for your events.'} right={<button onClick={csv} disabled={!rows?.length} className="btn !py-2.5 disabled:opacity-50">Download CSV</button>} />
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_260px]"><input className="inp" placeholder="Search name, email, booking ID…" value={q} onChange={e => setQ(e.target.value)} />
      <SelectMenu variant="light" label="Event" value={ev} onChange={setEv} options={[{ value: '', label: 'All events' }, ...titles.map(t => ({ value: t, label: t }))]} /></div>
    {rows === null ? <p className="text-slate-500">Loading…</p> : att
      ? <DataTable cols={[{ h: 'Name', r: p => <b>{p.name}</b> }, { h: 'Contact', r: p => <span className="text-xs">{p.email}<br />{p.phone}</span> }, { h: 'Event', r: p => p.event }, { h: 'Ticket', r: p => p.ticket }, { h: 'Check-in', r: p => p.checkedIn ? <Badge tone="green">checked in</Badge> : <Badge tone="gray">not yet</Badge> }]} rows={people} empty="No attendees yet." />
      : <DataTable cols={[{ h: 'Booking', r: b => <b className="text-bronze dark:text-gold">{b.bookingId}</b> }, { h: 'Event', r: b => b.event?.title }, { h: 'Attendee', r: b => <span>{b.attendee}<br /><span className="text-xs text-slate-500 dark:text-white/55">{b.email}</span></span> }, { h: 'Tickets', r: b => itemsText(b) }, { h: 'Amount', r: b => inr(b.total) }, { h: 'Status', r: status }, { h: 'Booked', r: b => day(b.createdAt) }]} rows={list} empty="No bookings yet." />}
  </>);
}

import { useEffect, useState } from 'react';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import SelectMenu from '../../components/SelectMenu';
import DataTable from '../../components/DataTable';
import { PageTitle, inr } from '../../components/charts';
const ROLES = [{ value: 'user', label: 'User' }, { value: 'organizer', label: 'Organizer' }, { value: 'admin', label: 'Admin' }];
export default function AdminUsers({ organizersOnly = false }) {
  const { user } = useAuth(), me = String(user._id || user.id), [users, setUsers] = useState(null), [events, setEvents] = useState([]), [q, setQ] = useState(''), [msg, setMsg] = useState(null);
  useEffect(() => { api.get('/dashboard/admin/users').then(r => setUsers(r.data)).catch(() => setUsers([])); if (organizersOnly) api.get('/events/organizer/mine').then(r => setEvents(r.data)).catch(() => {}); }, [organizersOnly]);
  const change = async (u, role) => { try { const { data } = await api.patch(`/dashboard/admin/users/${u._id}`, { role }); setUsers(list => list.map(x => x._id === u._id ? { ...x, role: data.role } : x)); setMsg({ ok: true, text: `${u.name} is now ${role}.` }); } catch (x) { setMsg({ text: x.response?.data?.message || 'Could not change role' }); } };
  const rows = (users || []).filter(u => (!organizersOnly || u.role === 'organizer') && (!q || (u.name + u.email).toLowerCase().includes(q.toLowerCase())));
  const stat = u => { const es = events.filter(e => e.organizer === u.name); return [es.length, es.reduce((n, e) => n + (e.revenue || 0), 0)]; };
  const cols = [{ h: 'Name', r: u => <span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#f6dcb4] to-[#d4a373] text-sm font-bold text-ink">{(u.name || '?')[0].toUpperCase()}</span><b>{u.name}</b></span> }, { h: 'Email', r: u => u.email },
    { h: 'Role', r: u => <div className="w-36"><SelectMenu variant="light" label={`Role of ${u.name}`} value={u.role} onChange={v => String(u._id) === me ? setMsg({ text: 'You cannot change your own role.' }) : change(u, v)} options={ROLES} /></div> },
    ...(organizersOnly ? [{ h: 'Events', r: u => stat(u)[0] }, { h: 'Revenue', r: u => inr(stat(u)[1]) }] : []), { h: 'Joined', r: u => new Date(u.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) }];
  return (<>
    <PageTitle title={organizersOnly ? 'Organizers' : 'Users'} sub={organizersOnly ? 'People who publish events on ELYVORA.' : 'Everyone registered on the platform. Change a role from the dropdown.'} />
    {msg && <p className={`mb-5 rounded-2xl p-4 text-sm font-medium ${msg.ok ? 'bg-gold/15' : 'bg-red-500/15 text-red-500'}`}>{msg.text}</p>}
    <input className="inp mb-5 max-w-md" placeholder="Search by name or email…" value={q} onChange={e => setQ(e.target.value)} />
    {users === null ? <p className="text-slate-500">Loading…</p> : <DataTable cols={cols} rows={rows} empty="No users found." />}
  </>);
}

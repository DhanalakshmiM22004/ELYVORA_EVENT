import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { ago } from '../lib';
const COLOR = { pending: 'bg-gray-500/20 text-gray-500', processing: 'bg-blue-500/20 text-blue-500', successful: 'bg-green-500/20 text-green-600', processed: 'bg-green-500/20 text-green-600', failed: 'bg-red-500/20 text-red-500', rejected: 'bg-red-500/20 text-red-500', refunded: 'bg-purple-500/20 text-purple-500', partially_refunded: 'bg-purple-500/20 text-purple-500', requested: 'bg-yellow-500/20 text-yellow-600' };
export const Badge = ({ s }) => <span className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${COLOR[s] || COLOR.pending}`}>{String(s).replace('_', ' ')}</span>;
export default function Admin() {
  const { user } = useAuth(), [tab, setTab] = useState('refunds'), [pays, setPays] = useState([]), [refs, setRefs] = useState([]), [msg, setMsg] = useState('');
  const load = () => { api.get('/payments/admin/all').then(r => setPays(r.data)).catch(() => {}); api.get('/refunds').then(r => setRefs(r.data)).catch(() => {}); };
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]);
  if (!localStorage.getItem('ely_token')) return <Navigate to="/login" />;
  if (user && user.role !== 'admin') return <p className="py-32 text-center">Admin access only.</p>;
  const act = async (id, what) => { try { await api.post(`/refunds/${id}/${what}`, what === 'reject' ? { note: prompt('Reason for declining?') || 'Not eligible' } : {}); setMsg(`Refund ${what}d`); load(); } catch (x) { setMsg(x.response?.data?.message || 'Error'); } };
  const T = 'px-3 py-3 text-left text-xs uppercase tracking-wider text-slate-500';
  return (
    <div className="mx-auto max-w-6xl px-5 py-14"><p className="label">Admin</p><h1 className="h2 !mb-4">Payments &amp; Refunds</h1>
      <div className="mb-5 flex gap-2">{['refunds', 'payments'].map(x => <button key={x} onClick={() => setTab(x)} className={`rounded-full px-5 py-2 text-sm capitalize ${tab === x ? 'bg-gold text-ink' : 'border border-black/15 dark:border-white/20'}`}>{x}{x === 'refunds' && refs.filter(r => r.status === 'requested').length > 0 && ` (${refs.filter(r => r.status === 'requested').length} pending)`}</button>)}</div>
      {msg && <p className="mb-4 rounded-2xl bg-gold/15 p-3 text-sm">{msg}</p>}
      <div className="card overflow-x-auto hover:!translate-y-0"><table className="w-full text-sm">
        {tab === 'refunds' ? <><thead><tr><th className={T}>When</th><th className={T}>Customer</th><th className={T}>Event / Booking</th><th className={T}>Amount</th><th className={T}>Status</th><th className={T}>Action</th></tr></thead>
          <tbody>{refs.map(r => <tr key={r._id} className="border-t border-black/5 dark:border-white/10"><td className="px-3 py-3">{ago(r.createdAt)}</td><td className="px-3">{r.user?.name}<br /><span className="text-xs text-slate-500">{r.user?.email}</span></td>
            <td className="px-3">{r.booking?.event?.title}<br /><span className="text-xs text-slate-500">{r.booking?.bookingId} · {r.percent}%</span></td><td className="px-3 font-semibold">₹{r.amount}</td><td className="px-3"><Badge s={r.status} />{r.note && <p className="text-xs text-slate-500">{r.note}</p>}</td>
            <td className="px-3">{['requested', 'failed'].includes(r.status) && <><button onClick={() => act(r._id, 'approve')} className="btn !px-4 !py-1.5 !text-xs">Approve</button> {r.status === 'requested' && <button onClick={() => act(r._id, 'reject')} className="ml-1 rounded-full border border-red-400 px-3 py-1.5 text-xs text-red-400">Decline</button>}</>}</td></tr>)}</tbody></>
          : <><thead><tr><th className={T}>When</th><th className={T}>Customer</th><th className={T}>Event</th><th className={T}>Method</th><th className={T}>Amount</th><th className={T}>Refunded</th><th className={T}>Status</th></tr></thead>
          <tbody>{pays.map(p => <tr key={p._id} className="border-t border-black/5 dark:border-white/10"><td className="px-3 py-3">{ago(p.createdAt)}</td><td className="px-3">{p.user?.name}</td><td className="px-3">{p.event?.title}</td><td className="px-3 capitalize">{p.method || '—'}<br /><span className="text-xs text-slate-500">{p.methodDetail}</span></td>
            <td className="px-3 font-semibold">₹{p.amount}</td><td className="px-3">{p.refunded ? `₹${p.refunded}` : '—'}</td><td className="px-3"><Badge s={p.status} />{p.failureReason && <p className="text-xs text-slate-500">{p.failureReason}</p>}</td></tr>)}</tbody></>}
      </table>{!(tab === 'refunds' ? refs : pays).length && <p className="p-6 text-slate-500">Nothing here yet.</p>}</div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import api from '../api';
import { ago } from '../lib';
import { useAuth } from '../context/AuthContext';
const Stars = ({ n }) => <span className="text-gold">{'★'.repeat(n)}<span className="opacity-30">{'★'.repeat(5 - n)}</span></span>;
export default function Reviews({ eventId, onChange }) {
  const { user } = useAuth(), [list, setList] = useState([]), [rating, setRating] = useState(5), [comment, setComment] = useState(''), [msg, setMsg] = useState('');
  const load = () => api.get(`/events/${eventId}/reviews`).then(r => setList(r.data));
  useEffect(() => { load(); }, [eventId]);
  const submit = async e => { e.preventDefault(); try { await api.post(`/events/${eventId}/reviews`, { rating, comment }); setComment(''); setMsg('Thank you for your review!'); load(); onChange?.(); } catch (x) { setMsg(x.response?.data?.message || 'Could not post review'); } };
  return (
    <div id="reviews"><h2 className="text-2xl font-bold">Reviews &amp; Ratings</h2>
      {user && <form onSubmit={submit} className="card mt-4 space-y-3 p-5 hover:!translate-y-0">
        <div className="flex gap-1 text-2xl">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} onClick={() => setRating(n)} className={n <= rating ? 'text-gold' : 'text-gray-400'}>★</button>)}</div>
        <textarea className="inp" rows="2" placeholder="Share your experience…" value={comment} onChange={e => setComment(e.target.value)} />
        <div className="flex items-center gap-3"><button className="btn !py-2">Post review</button><span className="text-sm text-gold">{msg}</span></div></form>}
      <div className="mt-4 space-y-3">{list.map(r => <div key={r._id} className="card p-4 hover:!translate-y-0"><div className="flex justify-between text-sm"><b>{r.user?.name}</b><span className="text-xs text-slate-500">{ago(r.createdAt)}</span></div><Stars n={r.rating} /><p className="mt-1 text-sm text-slate-600 dark:text-mute">{r.comment}</p></div>)}
        {!list.length && <p className="text-sm text-slate-500">No reviews yet. Be the first to rate this event.</p>}</div>
    </div>
  );
}

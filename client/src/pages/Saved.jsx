import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
export default function Saved() {
  const { user } = useAuth(), [events, setEvents] = useState([]);
  useEffect(() => { api.get('/events').then(r => setEvents(r.data)); }, []);
  if (!localStorage.getItem('ely_token')) return <Navigate to="/login" />;
  const list = events.filter(e => user?.saved?.includes(e._id));
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Your favourites" title="Saved" accent="Events" text="The events you love, all in one place." images={BANNERS.saved} />
      <div className="mx-auto min-h-[40vh] max-w-[1320px] px-6 pb-16 pt-8">
        {user && !list.length && <div className="rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none p-10 text-center"><p className="font-semibold">No saved events yet</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Tap the heart on any event.</p><Link to="/events" className="btn mt-5">Explore events</Link></div>}
        {list.length > 0 && <p className="mb-5 text-sm font-semibold">{list.length} saved event{list.length > 1 ? 's' : ''}</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{list.map(e => <EventCard key={e._id} e={e} />)}</div></div>
    </div>
  );
}

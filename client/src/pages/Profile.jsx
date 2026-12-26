import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Profile() {
  const { user } = useAuth();
  if (!localStorage.getItem('ely_token')) return <Navigate to="/login" />;
  if (!user) return <p className="py-32 text-center">Loading…</p>;
  const avatar = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=D4A373&color=080D16&bold=true&size=200`;
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Your account" title="My" accent="Profile" text="Your details and shortcuts." images={BANNERS.profile} />
      <div className="mx-auto max-w-[1000px] px-6 pb-16 pt-8"><div className="rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none p-8 text-center">
      <img src={avatar} alt={user.name} className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-gold" />
      <h1 className="mt-4 text-2xl font-bold">{user.name}</h1><p className="text-sm text-slate-500 dark:text-mute">{user.email}</p>
      <span className="label mt-3 inline-block">{user.role}</span>
      <div className="mt-6 flex justify-center gap-3"><Link to="/bookings" className="btn">My Bookings</Link><Link to="/events" className="btn-o !text-navy dark:!text-white">Explore Events</Link></div>
      </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-4">{[['/bookings', '🎟', 'My Bookings', 'Tickets and QR codes'], ['/saved', '♡', 'Saved Events', 'Your favourites'], ['/calendar', '📅', 'My Calendar', 'Upcoming events'], ['/notifications', '🔔', 'Notifications', 'Latest updates']].map(([to, icon, name, note]) => (
          <Link key={to} to={to} className="rounded-2xl border border-gold/25 bg-white shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none p-5 text-center transition hover:border-gold"><span aria-hidden="true" className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#fdebd3] to-[#f0cfa4] text-xl text-ink">{icon}</span><b className="mt-3 block text-sm">{name}</b><span className="text-xs text-slate-600 dark:text-slate-300">{note}</span></Link>))}</div>
      </div>
    </div>
  );
}

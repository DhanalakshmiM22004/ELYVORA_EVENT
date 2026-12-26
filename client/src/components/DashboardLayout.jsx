import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DIcon } from './dashIcons';
export const NAV = {
  user: [['', 'Dashboard', 'grid'], ['bookings', 'My Bookings', 'ticket'], ['saved', 'Saved Events', 'heart'], ['calendar', 'My Calendar', 'cal'], ['notifications', 'Notifications', 'bell'], ['profile', 'Profile', 'user']],
  organizer: [['', 'Dashboard', 'grid'], ['create', 'Create Event', 'plus'], ['events', 'My Events', 'cal'], ['bookings', 'Bookings', 'ticket'], ['attendees', 'Attendees', 'users'], ['revenue', 'Revenue', 'rupee'], ['reports', 'Reports', 'chart']],
  admin: [['', 'Dashboard', 'grid'], ['users', 'Users', 'users'], ['organizers', 'Organizers', 'briefcase'], ['events', 'Events', 'cal'], ['bookings', 'Bookings', 'ticket'], ['payments', 'Payments', 'card'], ['reports', 'Reports', 'chart']] };
const ROLE = { user: 'User', organizer: 'Organizer', admin: 'Admin' };
// Dark sidebar (avatar, role, menu, settings, logout) + content panel — shared by the User, Organizer and Admin dashboards
export default function DashboardLayout({ role, section, children }) {
  const { user, logout } = useAuth(), nav = useNavigate();
  const avatar = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=D4A373&color=080D16&bold=true&size=128`;
  const item = (key, label, icon) => { const on = section === key; return (
    <Link key={key} to={`/dashboard${key ? '/' + key : ''}`} aria-current={on ? 'page' : undefined} className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm transition ${on ? 'bg-gradient-to-r from-[#eebf8c] to-[#c9945a] font-semibold text-ink shadow-[0_6px_20px_rgba(212,163,115,.3)]' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}><DIcon k={icon} size={18} />{label}</Link>); };
  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-16 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-gold/25 shadow-[0_20px_60px_rgba(11,18,32,.18)] lg:grid-cols-[260px_1fr]">
        <aside className="flex min-w-0 flex-col bg-[#0a0e17] p-5 text-white lg:p-6" style={{ backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(212,163,115,.14), transparent 50%)' }}>
          <div className="flex items-center gap-3 lg:flex-col lg:items-start"><img src={avatar} alt={user.name} className="h-14 w-14 rounded-full object-cover ring-2 ring-gold" /><div className="min-w-0"><b className="block truncate text-base">{user.name}</b><span className="text-xs text-gold">{ROLE[role]}</span></div></div>
          <nav className="mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:mt-7 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Dashboard menu">{NAV[role].map(([k, l, i]) => item(k, l, i))}</nav>
          <div className="mt-3 flex gap-1.5 border-white/10 lg:mt-auto lg:flex-col lg:border-t lg:pt-4">{item('settings', 'Settings', 'settings')}
            <button onClick={() => { logout(); nav('/'); }} className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-500/15"><DIcon k="logout" size={18} />Logout</button></div>
        </aside>
        <main className="min-w-0 bg-[#fbf7f0] p-5 dark:bg-[#0d1424] sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

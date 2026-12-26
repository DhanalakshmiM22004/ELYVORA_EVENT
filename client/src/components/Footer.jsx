import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { SERVICES } from '../services';
const D = {
  facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  instagram: 'M17 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5zM16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01',
  youtube: 'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.48L15.45 11.75z',
  linkedin: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
  pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', up: 'M18 15l-6-6-6 6' };
const Ic = ({ d, s = 16 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const X = <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>;
const SOCIAL = [['Facebook', 'https://facebook.com', <Ic d={D.facebook} />], ['X', 'https://x.com', X], ['Instagram', 'https://instagram.com', <Ic d={D.instagram} />], ['YouTube', 'https://youtube.com', <Ic d={D.youtube} />], ['LinkedIn', 'https://linkedin.com', <Ic d={D.linkedin} />]];
const Col = ({ title, children }) => <div><h4 className="mb-4 text-[15px] font-semibold text-white">{title}</h4><div className="space-y-2.5">{children}</div></div>;
const L = ({ to, children }) => <Link className="block text-sm text-white/75 transition hover:translate-x-1 hover:text-gold" to={to}>{children}</Link>;
export default function Footer() {
  const { user } = useAuth(), role = user?.role, staff = role === 'organizer' || role === 'admin';
  return (
    <footer className="mt-24 bg-ink pt-16 text-white">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10 xl:flex xl:justify-between">
        <div><Logo size={64} goldTag />
          <div className="mt-6 flex gap-3">{SOCIAL.map(([n, href, icon]) => <a key={n} href={href} target="_blank" rel="noreferrer" aria-label={n} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/90 transition hover:-translate-y-0.5 hover:border-gold hover:text-gold">{icon}</a>)}</div></div>
        <Col title="Quick Links"><L to="/">Home</L><L to="/events">Events</L><L to="/categories">Categories</L><L to="/services">Services</L><L to="/about">About Us</L><L to="/contact">Contact</L></Col>
        <Col title="Our Services">{SERVICES.filter(s => staff || s.id !== 'organizer-tools').map(s => <L key={s.id} to={s.to}>{s.short || s.name}</L>)}</Col>
        <Col title="For Users"><L to="/bookings">My Bookings</L><L to="/saved">Saved Events</L><L to="/calendar">My Calendar</L><L to="/notifications">Notifications</L><L to="/profile">Profile</L></Col>
        {role === 'organizer' && <Col title="For Organizers"><L to="/dashboard/create">Create Event</L><L to="/dashboard/events">Manage Events</L><L to="/dashboard/revenue">Revenue Reports</L><L to="/scan">Scan Tickets</L><L to="/contact">Support</L></Col>}
        {role === 'admin' && <Col title="For Admin"><L to="/dashboard/create">Create Event</L><L to="/dashboard/events">Manage Events</L><L to="/dashboard/users">Users</L><L to="/dashboard/payments">Payments &amp; Refunds</L><L to="/dashboard/reports">Reports</L><L to="/scan">Scan Tickets</L></Col>}
        <Col title="Contact Us">{[[D.mail, 'elyvoraevent@gmail.com'], [D.phone, '+91 98765 43210'], [D.pin, 'Chennai, India']].map(([d, t]) => <p key={t} className="flex items-center gap-3 text-sm text-white/75"><span className="text-gold"><Ic d={d} s={17} /></span>{t}</p>)}</Col>
        
      </div>
      <div className="mx-auto mt-12 flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-6 text-sm text-white/75 sm:px-8 lg:px-10">
        <p>© 2026 <b className="text-white">ELYVORA</b>. All rights reserved.</p>
        <div className="flex items-center gap-4"><div className="flex items-center gap-3 text-xs text-gold"><Link to="/privacy" className="hover:underline">Privacy Policy</Link><span className="text-white/30">|</span><Link to="/terms" className="hover:underline">Terms of Service</Link><span className="text-white/30">|</span><Link to="/cookies" className="hover:underline">Cookies</Link></div>
          <button onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="flex h-10 w-10 items-center justify-center rounded-full border border-gold text-gold transition hover:bg-gold hover:text-ink"><Ic d={D.up} s={20} /></button></div>
      </div>
    </footer>
  );
}

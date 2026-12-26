import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import NotifIcon, { BellIcon } from './NotifIcon';
import api from '../api';
import { ago, startAt } from '../lib';
import { SERVICES } from '../services';
import { useAuth } from '../context/AuthContext';
const D = {
  search: 'M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 14h2M12 14h2M16 14h.01M8 18h2M12 18h2',
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  mic: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8', chev: 'M6 9l6 6 6-6' };
const Ic = ({ d, s = 22 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const Badge = ({ n }) => n > 0 ? <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#0a0e17]">{n > 9 ? '9+' : n}</span> : null;
const linkCls = ({ isActive }) => `relative whitespace-nowrap text-[15px] font-medium transition hover:text-goldh 2xl:text-base ${isActive ? 'text-gold' : 'text-white'}`;
const NL = ({ to, end, children }) => <NavLink to={to} end={end} className={linkCls}>{({ isActive }) => <>{children}{isActive && <span className="absolute -bottom-[9px] left-0 h-[2px] w-full rounded bg-gradient-to-r from-gold to-goldh" />}</>}</NavLink>;
export default function Navbar() {
  const { user, logout } = useAuth(), nav = useNavigate(), inp = useRef(null);
  const [open, setOpen] = useState(false), [menu, setMenu] = useState(false), [bell, setBell] = useState(false), [svc, setSvc] = useState(false), [q, setQ] = useState(''), [listen, setListen] = useState(false);
  const [n, setN] = useState({ items: [], unread: 0 }), [upcoming, setUpcoming] = useState(0);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('ely_theme') === 'dark'; } catch { return false; } });
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); try { localStorage.setItem('ely_theme', dark ? 'dark' : 'light'); } catch {} }, [dark]);
  useEffect(() => { const f = () => { setMenu(false); setBell(false); setSvc(false); }; document.addEventListener('click', f); return () => document.removeEventListener('click', f); }, []);
  const load = () => {
    api.get('/notifications').then(r => setN(r.data)).catch(() => {});
    api.get('/bookings/mine').then(r => setUpcoming(r.data.filter(b => b.status !== 'cancelled' && b.event && startAt(b.event) > new Date()).length)).catch(() => {});
  };
  useEffect(() => { if (!user) return; load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [user]);
  const search = e => { e?.preventDefault(); nav(`/events?q=${encodeURIComponent(q.trim())}`); setOpen(false); };
  const voice = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return inp.current?.focus();
    const r = new R(); r.lang = 'en-IN'; r.onstart = () => setListen(true); r.onend = () => setListen(false);
    r.onresult = e => { const t = e.results[0][0].transcript; setQ(t); nav(`/events?q=${encodeURIComponent(t)}`); }; r.start();
  };
  const go = async x => { setBell(false); if (!x.read) { await api.post(`/notifications/${x._id}/read`).catch(() => {}); load(); } nav(x.link || '/notifications'); };
  const readAll = async e => { e.stopPropagation(); await api.post('/notifications/read-all').catch(() => {}); load(); };
  const avatar = user && (user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=D4A373&color=080D16&bold=true&size=96`);
  const staff = user && ['organizer', 'admin'].includes(user.role);
  const mi = 'block px-5 py-2.5 text-sm text-white transition hover:bg-white/10 hover:text-goldh';
  const icon = 'relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full text-white transition hover:text-gold';
  return (
    <header className="sticky top-0 z-50 h-0">{/* zero-height so the hero can sit underneath the floating bar */}
      <div className="mx-auto w-[calc(100%-1.5rem)] max-w-[1600px] pt-3 sm:w-[calc(100%-3rem)]">
        <div className="relative flex h-[78px] items-center justify-between gap-2 rounded-[30px] border border-white/15 bg-[#080c14]/75 px-3 shadow-[0_12px_40px_rgba(0,0,0,.45)] backdrop-blur-xl sm:px-6 xl:gap-5 xl:px-9">
          <Link to="/" className="shrink-0 max-sm:[&>span]:gap-2 max-sm:[&_svg]:h-9 max-sm:[&_svg]:w-9 max-sm:[&>span>span>span:first-child]:text-[17px]"><Logo size={50} /></Link>
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7 2xl:gap-9">
            <NL to="/" end>Home</NL><NL to="/events">Events</NL><NL to="/categories">Categories</NL>
            <div className="relative" onMouseEnter={() => setSvc(true)} onMouseLeave={() => setSvc(false)} onClick={e => e.stopPropagation()}>
              <NL to="/services">Services</NL>
              {svc && <div className="absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-6"><div className="overflow-hidden rounded-2xl border border-gold/25 bg-[#0a0e17] p-2 shadow-[0_20px_50px_rgba(0,0,0,.6)]" onClick={() => setSvc(false)}>
                {SERVICES.map(s => <Link key={s.id} to={s.to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white transition hover:bg-white/10 hover:text-goldh"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold"><Ic d={s.icon} s={17} /></span>{s.name}</Link>)}
                <Link to="/services" className="mt-1 block border-t border-white/10 px-3 py-2.5 text-center text-xs font-semibold text-gold hover:text-goldh">View all services →</Link></div></div>}
            </div>
            <NL to="/about">About Us</NL><NL to="/contact">Contact</NL>
          </nav>
          <form onSubmit={search} className="hidden h-12 w-[210px] items-center gap-3 rounded-full border border-white/20 bg-white/[.04] pl-4 pr-1.5 text-white transition focus-within:border-gold xl:flex 2xl:w-[300px]">
            <button aria-label="Search" className="text-white"><Ic d={D.search} s={20} /></button>
            <input ref={inp} value={q} onChange={e => setQ(e.target.value)} placeholder="Search events..." className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/70" />
            <button type="button" onClick={voice} aria-label="Voice search" className={`flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:text-gold ${listen ? 'animate-pulse bg-gold !text-ink' : ''}`}><Ic d={D.mic} s={18} /></button>
          </form>
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <Link to="/events" aria-label="Search" className={`${icon} hidden lg:flex xl:hidden`}><Ic d={D.search} s={21} /></Link>
            {user ? (<>
              <Link to="/saved" aria-label="Saved events" className={`${icon} hidden 2xl:flex`}><Ic d={D.heart} /></Link>
              <Link to="/calendar" aria-label="My calendar" className={`${icon} hidden 2xl:flex`}><Ic d={D.cal} /><Badge n={upcoming} /></Link>
              <div className="relative" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setBell(!bell); setMenu(false); }} aria-label="Notifications" className={`${icon} ${bell ? '!text-gold' : ''}`}><BellIcon size={23} /><Badge n={n.unread} /></button>
                {bell && <div className="absolute right-0 mt-4 w-[22rem] max-w-[88vw] max-sm:fixed max-sm:left-0 max-sm:right-0 max-sm:top-full max-sm:mt-2 max-sm:w-auto max-sm:max-w-none overflow-hidden rounded-3xl border border-gold/20 bg-ink shadow-soft" style={{ backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(212,163,115,.18), transparent 50%)' }}>
                  <div className="flex items-center justify-between px-5 pb-3 pt-4"><div><p className="text-[10px] uppercase tracking-[.2em] text-gold">Inbox</p><b className="text-white">Notifications</b></div>{n.unread > 0 && <button onClick={readAll} className="text-xs text-gold hover:text-goldh">Mark all read</button>}</div>
                  <div className="thin-scroll max-h-96 overflow-y-auto border-t border-white/10">
                    {n.items.slice(0, 6).map(x => <button key={x._id} onClick={() => go(x)} className={`flex w-full gap-3 border-b border-white/5 px-5 py-3 text-left transition hover:bg-white/5 ${x.read ? 'opacity-60' : ''}`}><NotifIcon type={x.type} size={38} />
                      <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><b className="truncate text-[13px] text-white">{x.title}</b>{!x.read && <i className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" />}</span><span className="line-clamp-2 text-xs text-mute">{x.message}</span><span className="mt-1 block text-[10px] text-gold/80">{ago(x.createdAt)}</span></span></button>)}
                    {!n.items.length && <p className="px-5 py-10 text-center text-sm text-mute">No notifications yet</p>}</div>
                  <Link to="/notifications" onClick={() => setBell(false)} className="block border-t border-white/10 py-3 text-center text-xs font-semibold text-gold hover:bg-white/5">View all notifications</Link></div>}
              </div>
              <div className="relative" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setMenu(!menu); setBell(false); }} aria-label="Account menu" className="flex items-center gap-1 rounded-full py-1 pl-1 text-white transition hover:text-gold">
                  <img src={avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-white/25 sm:h-11 sm:w-11" /><span className={`hidden sm:block transition ${menu ? 'rotate-180' : ''}`}><Ic d={D.chev} s={16} /></span></button>
                {menu && <div className="absolute right-0 mt-4 thin-scroll max-h-[calc(100dvh-7.5rem)] w-60 overflow-y-auto rounded-2xl border border-gold/20 bg-ink py-2 shadow-soft" onClick={() => setMenu(false)}>
                  <div className="border-b border-white/10 px-5 pb-3 pt-2"><b className="block text-sm text-white">{user.name}</b><span className="text-xs text-mute">{user.email}</span></div>
                  <Link className={mi} to="/dashboard">Dashboard</Link><Link className={mi} to="/bookings">My Bookings</Link><Link className={mi} to="/saved">Saved Events</Link><Link className={mi} to="/calendar">My Calendar</Link><Link className={mi} to="/notifications">Notifications</Link>
                  <Link className={mi} to="/planner">AI Planner</Link>
                  {staff && <Link className={mi} to="/scan">Scan Tickets</Link>}{user.role === 'admin' && <Link className={mi} to="/dashboard/payments">Payments &amp; Refunds</Link>}
                  <Link className={mi} to="/profile">Profile</Link><button onClick={logout} className={`${mi} w-full border-t border-white/10 text-left text-red-400`}>Logout</button></div>}
              </div>
            </>) : <Link to="/login" className="btn !px-5 !py-2.5 sm:!px-7 sm:!py-3">Login</Link>}
            <button onClick={() => setDark(!dark)} aria-label="Toggle theme" className="ml-1 hidden h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/[.04] text-white transition hover:border-gold hover:text-gold sm:flex"><Ic d={dark ? D.sun : D.moon} s={19} /></button>
            <button onClick={() => setOpen(!open)} aria-label="Menu" className="ml-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-xl text-white sm:h-11 sm:w-11 lg:hidden">{open ? '×' : '☰'}</button>
          </div>
        </div>
        {open && <div data-mobile-menu className="thin-scroll mt-2 max-h-[calc(100dvh-7.5rem)] overflow-y-auto rounded-3xl border border-white/15 bg-[#080c14]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,.6)] backdrop-blur-xl lg:hidden" onClick={e => e.target.closest('a') && setOpen(false)}>
          <form onSubmit={search} className="mb-4 flex h-12 items-center gap-3 rounded-full border border-white/20 bg-white/[.04] pl-4 pr-1.5 text-white"><Ic d={D.search} s={20} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search events..." className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/70" /><button type="button" onClick={voice} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"><Ic d={D.mic} s={17} /></button></form>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-white">{[['/', 'Home'], ['/events', 'Events'], ['/categories', 'Categories'], ['/services', 'Services'], ['/about', 'About Us'], ['/contact', 'Contact'], ['/planner', 'AI Planner']].concat(user ? [['/saved', 'Saved Events'], ['/calendar', 'My Calendar'], ['/bookings', 'My Bookings']] : []).map(([to, l]) => <Link key={to} to={to} className="py-1 text-[15px] hover:text-gold">{l}</Link>)}</div>
          <button type="button" onClick={() => setDark(!dark)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-white/25 py-2.5 text-sm text-white sm:hidden"><Ic d={dark ? D.sun : D.moon} s={17} />{dark ? 'Light mode' : 'Dark mode'}</button>
          <p className="mb-2 mt-4 text-[10px] uppercase tracking-[.2em] text-gold">Our services</p><div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-white/80">{SERVICES.map(s => <Link key={s.id} to={s.to} className="hover:text-gold">{s.short || s.name}</Link>)}</div></div>}
      </div>
    </header>
  );
}

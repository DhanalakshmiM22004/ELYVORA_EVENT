import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SelectMenu from './SelectMenu';
import { GoldLines, Wave } from './PageHero';
import { useAuth } from '../context/AuthContext';
const bg = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2400&q=80';
const P = { search: 'M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 14h2M12 14h2M16 14h.01M8 18h2M12 18h2',
  chev: 'M6 9l6 6 6-6', arrow: 'M5 12h14M13 6l6 6-6 6', plus: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8v8M8 12h8' };
const Ic = ({ k, s = 20, className = '' }) => <svg className={className} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={P[k]} /></svg>;
const WHEN = [['', 'Any Date'], ['today', 'Today'], ['weekend', 'This Weekend'], ['week', 'Next 7 Days'], ['month', 'This Month']];
const CITIES = ['Chennai', 'Bengaluru', 'Mumbai'];
export default function Hero() {
  const nav = useNavigate(), { user } = useAuth(), [q, setQ] = useState(''), [city, setCity] = useState(''), [when, setWhen] = useState('');
  const create = !user ? '/register' : ['organizer', 'admin'].includes(user.role) ? '/dashboard/create' : '/contact';
  const go = e => { e.preventDefault(); const p = new URLSearchParams(); if (q.trim()) p.set('q', q.trim()); if (city) p.set('city', city); if (when) p.set('when', when); nav(`/events${p.toString() ? '?' + p : ''}`); };
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center bg-[#06080f] bg-cover bg-center px-5 pb-44 pt-36 text-center text-white"
      style={{ backgroundImage: `radial-gradient(circle at 50% 22%, rgba(212,163,115,.34), transparent 55%), linear-gradient(rgba(6,8,15,.6), rgba(6,8,15,.9)), url(${bg})` }}>
      <GoldLines />
      <Wave className="fill-cream dark:fill-navy" />
      <p className="relative flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[.3em] text-gold sm:gap-6 sm:text-sm sm:tracking-[.45em] 2xl:text-base"><span className="h-px w-10 bg-gradient-to-r from-transparent to-gold sm:w-32" />Crafting Extraordinary Experiences<span className="h-px w-10 bg-gradient-to-l from-transparent to-gold sm:w-32" /></p>
      <h1 className="relative mt-8 text-[2.6rem] font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl 2xl:text-[6.6rem]">Extraordinary Events.<br />
        <span className="bg-gradient-to-r from-[#f6d6a4] via-[#dba96d] to-[#b9824a] bg-clip-text text-transparent">Unforgettable <em className="font-semibold italic">Moments.</em></span></h1>
      <div className="relative my-8 h-px w-[min(620px,80%)] bg-gradient-to-r from-transparent via-gold to-transparent">
        <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_10px_#E7BE86]" width="30" height="30" viewBox="0 0 24 24" fill="#F5D9AE"><path d="M12 1l2 8 8 3-8 3-2 8-2-8-8-3 8-3z" /></svg></div>
      <p className="relative max-w-2xl text-lg leading-relaxed text-white/90 sm:text-2xl 2xl:text-[1.7rem]">Discover concerts, weddings, workshops, sports<br className="hidden sm:block" /> and experiences happening around you.</p>
      <div className="relative mt-10 flex flex-wrap justify-center gap-5">
        <Link to="/events" className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#eebf8c] to-[#c9945a] px-10 py-[1.15rem] text-base font-bold text-ink shadow-[0_10px_34px_rgba(212,163,115,.4)] transition hover:-translate-y-0.5 hover:brightness-110 2xl:text-lg">Explore Events <Ic k="arrow" s={20} /></Link>
        <Link to={create} className="inline-flex items-center gap-3 rounded-full border border-gold/80 bg-ink/40 px-9 py-[1.15rem] text-base font-medium text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-gold/15 2xl:text-lg"><Ic k="plus" s={26} className="text-gold" />Create an Event</Link>
      </div>
      <form onSubmit={go} className="relative z-20 mt-14 flex w-full max-w-5xl flex-col items-stretch gap-1 rounded-[1.7rem] border border-gold/45 bg-[#0a0e17]/75 p-2.5 shadow-[0_24px_70px_rgba(0,0,0,.55),0_0_50px_rgba(212,163,115,.14)] backdrop-blur-md md:grid md:grid-cols-2 lg:flex lg:flex-row lg:items-center 2xl:max-w-[1180px]">
        <label className="flex min-w-0 flex-[1.4] items-center gap-3 px-4 md:col-span-2 md:px-6"><span className="text-white"><Ic k="search" s={26} /></span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search events..." aria-label="Search events" className="w-full bg-transparent py-5 text-base text-white outline-none placeholder:text-white/70 2xl:text-lg" /></label>
        <span className="hidden h-10 w-px bg-gold/60 lg:block" />
        <SelectMenu variant="dark" label="Location" className="flex-1" icon={<Ic k="pin" s={26} />} value={city} onChange={setCity} options={[{ value: '', label: 'Any Location' }, ...CITIES.map(c => ({ value: c, label: c }))]} />
        <span className="hidden h-10 w-px bg-gold/60 lg:block" />
        <SelectMenu variant="dark" label="Date" className="flex-1" icon={<Ic k="cal" s={26} />} value={when} onChange={setWhen} options={WHEN.map(([value, label]) => ({ value, label }))} />
        <button className="inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#eebf8c] to-[#c9945a] px-12 py-5 md:col-span-2 text-base font-bold text-ink transition hover:brightness-110 2xl:text-lg">Search <Ic k="arrow" s={20} /></button>
      </form>
      <button onClick={() => document.getElementById('home-content')?.scrollIntoView({ behavior: 'smooth' })} aria-label="Scroll down" className="absolute bottom-14 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-gold">
        <span className="flex items-center gap-5"><span className="h-px w-24 bg-gradient-to-r from-transparent to-gold/60 sm:w-44" />
          <span className="flex h-14 w-9 justify-center rounded-full border-2 border-gold pt-2.5"><span className="h-3.5 w-0.5 animate-bounce rounded bg-gold" /></span><span className="h-px w-24 bg-gradient-to-l from-transparent to-gold/60 sm:w-44" /></span><Ic k="chev" s={20} /></button>
    </section>
  );
}

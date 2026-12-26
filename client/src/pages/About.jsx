import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BANNERS } from '../bannerImages';
import PageHero from '../components/PageHero';
import api from '../api';
const SERIF = { fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" };
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;
const COVER = [U('1519167758481-83f550bb49b3'), U('1511795409834-ef04bbd61622'), U('1540575467063-178a50c2df87')];   // ballroom / hall
const VIDEO = import.meta.env?.VITE_ABOUT_VIDEO;     // optional: a YouTube embed link, e.g. https://www.youtube.com/embed/XXXX
// ---- edit these numbers for your brand ----
const STATS = [{ icon: 'star', n: 1, s: 'K+', label: 'Events Hosted' }, { icon: 'users', n: 500, s: 'K+', label: 'Happy Attendees' }, { icon: 'trophy', n: 50, s: '+', label: 'Organizers' }, { icon: 'heart', n: 99, s: '%', label: 'Satisfaction Rate' }];
const P = { star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z', users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3a1 1 0 0 1 1 1v1a4 4 0 0 1-4 4M7 5H4a1 1 0 0 0-1 1v1a4 4 0 0 0 4 4', heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4', spark: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z', play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z' };
const Ic = ({ k, s = 28, fill }) => <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={P[k]} /></svg>;
// tries each source in turn; if all fail it simply stays empty (dark background shows)
function Photo({ srcs, className = '', alt = '' }) {
  const [i, setI] = useState(0);
  return i >= srcs.length ? null : <img key={i} src={srcs[i]} alt={alt} className={className} onError={e => { e.stopPropagation(); e.currentTarget.dataset.fb = 1; setI(i + 1); }} />;
}
// numbers count up the first time they scroll into view
function Counter({ n, s }) {
  const [v, setV] = useState(0), ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(n);
    const io = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; io.disconnect(); const t0 = performance.now(), run = t => { const p = Math.min(1, (t - t0) / 1400); setV(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); });
    io.observe(el); return () => io.disconnect();
  }, [n]);
  return <b ref={ref} className="text-3xl font-bold text-navy dark:text-white md:text-4xl">{v}{s}</b>;
}
// video-style card: play button starts a photo highlights reel (or your own video if VITE_ABOUT_VIDEO is set)
function Reel({ slides }) {
  const [on, setOn] = useState(false), [i, setI] = useState(0);
  useEffect(() => { if (!on || VIDEO) return; const t = setInterval(() => setI(x => (x + 1) % slides.length), 3200); return () => clearInterval(t); }, [on, slides.length]);
  if (on && VIDEO) return <div className="aspect-video overflow-hidden rounded-3xl bg-ink shadow-soft"><iframe title="ELYVORA film" className="h-full w-full" src={VIDEO + (VIDEO.includes('?') ? '&' : '?') + 'autoplay=1'} allow="autoplay; encrypted-media; fullscreen" allowFullScreen /></div>;
  return (
    <div className="group relative aspect-video overflow-hidden rounded-3xl bg-ink shadow-soft ring-1 ring-gold/20">
      <Photo srcs={COVER} alt="ELYVORA event hall" className="absolute inset-0 h-full w-full object-cover" />
      {on && slides.map((s, k) => <img key={s.src} src={s.src} alt={s.title} className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ${k === i ? 'scale-105 opacity-100' : 'scale-100 opacity-0'}`} />)}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/25" />
      {on ? <>
        <p className="absolute bottom-4 left-5 text-sm font-semibold text-white drop-shadow">{slides[i]?.title}</p>
        <div className="absolute bottom-5 right-16 flex gap-1.5">{slides.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-gold' : 'w-1.5 bg-white/60'}`} />)}</div>
        <button onClick={() => setOn(false)} aria-label="Pause highlights" className="absolute bottom-3 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur transition hover:text-gold"><Ic k="pause" s={16} fill /></button></>
        : <button onClick={() => setOn(true)} aria-label="Play highlights" className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/80 bg-ink/55 pl-1 text-white shadow-[0_0_40px_rgba(0,0,0,.5)] backdrop-blur transition duration-300 group-hover:scale-110 group-hover:border-gold group-hover:text-gold"><Ic k="play" s={34} fill /></button>}
    </div>
  );
}
export default function About() {
  const [slides, setSlides] = useState(COVER.map((src, i) => ({ src, title: ['ELYVORA moments', 'Unforgettable celebrations', 'Extraordinary experiences'][i] })));
  useEffect(() => { api.get('/events').then(r => { const s = r.data.filter(e => e.image).slice(0, 6).map(e => ({ src: e.image, title: e.title })); if (s.length > 1) setSlides(s); }).catch(() => {}); }, []);
  return (<>
    <PageHero eyebrow="About us" title="Crafting Extraordinary" accent="Experiences" text="More than just events — we create memories." images={BANNERS.about} />
    {/* ===== welcome + video + stats ===== */}
    <section className="bg-cream pb-20 pt-8 dark:bg-navy">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <Reel slides={slides} />
          <div><h2 className="text-3xl font-semibold text-navy dark:text-white md:text-4xl" style={SERIF}>Welcome to ELYVORA</h2><span className="mb-6 mt-3 block h-0.5 w-12 bg-gold" />
            <p className="leading-relaxed text-slate-700 dark:text-white/75">At ELYVORA, we believe every event is a story worth celebrating. From grand concerts and cultural festivals to intimate workshops and dream weddings, we bring people together through unforgettable experiences.</p>
            <p className="mt-5 leading-relaxed text-slate-700 dark:text-white/75">Our mission is to make event planning simple, enjoyable, and extraordinary for everyone.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link to="/events" className="btn !px-7">Explore Events</Link><Link to="/contact" className="inline-flex items-center rounded-full border border-bronze px-7 py-3 text-sm font-semibold text-bronze transition hover:bg-gold/10 dark:border-gold dark:text-gold">Contact Us</Link></div></div>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-y-8 border-t border-black/10 pt-10 dark:border-white/10 md:grid-cols-4">{STATS.map((s, i) => (
          <div key={s.label} className={`flex flex-col items-center gap-1.5 text-center ${i % 2 ? 'border-l border-black/10 dark:border-white/10' : ''} ${i ? 'md:border-l md:border-black/10 md:dark:border-white/10' : ''}`}>
            <span className="text-bronze dark:text-gold"><Ic k={s.icon} s={32} fill={s.icon === 'star' || s.icon === 'heart'} /></span><Counter n={s.n} s={s.s} /><span className="text-sm text-slate-600 dark:text-white/70">{s.label}</span></div>))}</div>
        {/* ===== values ===== */}
        <div className="mt-20"><p className="label">What we stand for</p><h2 className="h2 !mb-8" style={SERIF}>Our Values</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[['heart', 'Passion', 'We pour heart into every detail so every event feels personal.'], ['shield', 'Trust', 'Secure payments, verified organizers and tickets you can rely on.'], ['spark', 'Innovation', 'AI planning, smart reminders and QR entry make events effortless.'], ['users', 'Community', 'We bring people together to celebrate, learn and connect.']].map(([ic, t, d]) => (
            <div key={t} className="rounded-2xl border bg-white p-7 text-center shadow-soft border-gold/25 dark:border-gold/35 dark:bg-[#17223a] transition duration-300 hover:-translate-y-1.5 hover:border-gold/60"><span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#f6dcb4] to-[#d4a373] text-ink shadow"><Ic k={ic} s={28} fill={ic === 'heart' || ic === 'spark'} /></span>
              <h3 className="mt-5 text-lg font-bold text-navy dark:text-white">{t}</h3><p className="mt-1 text-sm text-slate-600 dark:text-white/70">{d}</p></div>))}</div></div>
        {/* ===== call to action ===== */}
        <div className="mt-20 overflow-hidden rounded-3xl bg-[#0a0e17] px-8 py-12 text-center text-white md:px-14" style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(212,163,115,.28), transparent 60%)' }}>
          <h2 className="text-3xl font-semibold md:text-4xl" style={SERIF}>Ready to create your next unforgettable event?</h2><p className="mx-auto mt-3 max-w-xl text-white/75">Join thousands of organizers and attendees who trust ELYVORA.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4"><Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#eebf8c] to-[#c9945a] px-9 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:brightness-110">Get Started →</Link><Link to="/events" className="inline-flex items-center rounded-full border border-gold/80 px-9 py-3.5 text-sm font-semibold transition hover:bg-gold/15">Browse Events</Link></div></div>
      </div>
    </section>
  </>);
}

import { useState } from 'react';
import { useLocation } from 'react-router-dom';
// Dark photo banner with a curved bottom edge, shared by the Services and Contact pages
// thin gold light trails at both edges
export const GoldLines = () => ['left-0', 'right-0 -scale-x-100'].map(side => (
  <svg key={side} aria-hidden="true" viewBox="0 0 200 300" preserveAspectRatio="none" fill="none" stroke="#D4A373" className={`pointer-events-none absolute inset-y-0 hidden h-full w-24 md:block lg:w-52 ${side}`}>
    {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-10 ${60 + i * 12}C60 ${90 + i * 8} ${40 + i * 10} ${230 - i * 6} ${190 + i * 6} 300`} strokeWidth=".8" opacity={.6 - i * .1} vectorEffect="non-scaling-stroke" />)}
  </svg>));
// curved bottom edge; `className` sets the colour of the page below
export const Wave = ({ className = 'fill-cream dark:fill-navy' }) => (
  <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className={`pointer-events-none absolute -bottom-px left-0 h-8 w-full md:h-14 ${className}`}><path d="M0 8C260 48 620 52 900 34S1300 22 1440 40V60H0Z" /></svg>);

export default function PageHero({ eyebrow, title, accent, text, images, imageClass = 'top-0 h-full', children }) {
  const [failed, setFailed] = useState({});                 // links that did not load
  const src = images.find(x => !failed[x]);
  const { pathname } = useLocation();
  if (pathname.startsWith('/dashboard')) return (            // the dashboard already has its own layout
    <div className="px-6 pt-4"><h1 className="text-2xl font-bold">{title} {accent}</h1><p className="text-sm text-slate-600 dark:text-mute">{text}</p>{children}</div>);
  return (
    <section className="relative overflow-hidden bg-[#0d0a12] pb-20 pt-32 text-white md:pb-24 md:pt-36">
      {src && <img key={src} src={src} alt="" data-fb="1" onError={() => setFailed(f => ({ ...f, [src]: true }))} className={`absolute right-0 w-full object-cover opacity-50 [mask-image:linear-gradient(to_right,transparent,black_35%,black_80%,transparent)] md:w-[62%] md:opacity-100 ${imageClass}`} />}
      <GoldLines />
      <div className="relative mx-auto max-w-[1320px] px-6">
        <p className="text-sm font-semibold uppercase tracking-[.25em] text-gold">✦ {eyebrow}</p>
        <h1 className="mt-2 text-5xl font-semibold leading-tight md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{title} <span className="text-[#efbd7f]">{accent}</span></h1>
        <p className="mt-3 max-w-xl text-lg font-medium leading-relaxed text-white [text-shadow:0_1px_8px_rgba(0,0,0,.9)]">{text}</p>
        {children}
      </div>
      <Wave />
    </section>
  );
}

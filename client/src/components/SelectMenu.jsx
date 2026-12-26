import { useEffect, useRef, useState } from 'react';
// Brand-styled dropdown (replaces the browser's plain <select> list). variant: 'dark' (hero) | 'light' (forms, follows light/dark theme)
const Chev = ({ open }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 transition ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>;
const Tick = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>;
export default function SelectMenu({ value, onChange, options, icon, label, variant = 'dark', className = '' }) {
  const [open, setOpen] = useState(false), [hi, setHi] = useState(0), [up, setUp] = useState(false), box = useRef(null);
  const idx = Math.max(0, options.findIndex(o => String(o.value) === String(value))), cur = options[idx];
  const dark = variant === 'dark';
  useEffect(() => {
    if (!open) return;
    const out = e => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out); document.addEventListener('touchstart', out);
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('touchstart', out); };
  }, [open]);
  const toggle = () => { if (!open) { const r = box.current.getBoundingClientRect(); setUp(window.innerHeight - r.bottom < 300 && r.top > 300); setHi(idx); } setOpen(!open); };
  const pick = o => { onChange(o.value); setOpen(false); };
  const key = e => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); open ? setHi((hi + 1) % options.length) : toggle(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open ? setHi((hi - 1 + options.length) % options.length) : toggle(); }
    else if ((e.key === 'Enter' || e.key === ' ') && open) { e.preventDefault(); pick(options[hi]); }
  };
  const trigger = dark ? 'flex w-full items-center gap-3 px-4 py-5 text-left text-base text-white md:px-6 2xl:text-lg' : `flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-left text-sm text-navy outline-none transition dark:bg-ink dark:text-white ${open ? 'border-gold' : 'border-black/10 dark:border-white/10'}`;
  const panel = dark ? 'border-gold/40 bg-[#0a0e17]/95 shadow-[0_24px_60px_rgba(0,0,0,.65),0_0_30px_rgba(212,163,115,.12)]' : 'border-black/10 bg-white shadow-soft dark:border-white/15 dark:bg-[#111a2c]';
  return (
    <div ref={box} className={`relative min-w-0 ${className}`} onKeyDown={key}>
      <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={toggle} className={trigger}>
        {icon && <span className="text-gold">{icon}</span>}<span className="flex-1 truncate">{cur?.label}</span><span className={dark ? 'text-white/80' : 'text-slate-500'}><Chev open={open} /></span></button>
      {open && <ul role="listbox" aria-label={label} className={`absolute left-0 thin-scroll z-[70] max-h-[22rem] min-w-full overflow-y-auto rounded-2xl border p-1.5 backdrop-blur-xl ${panel} ${up ? 'bottom-full mb-3' : 'top-full mt-3'}`} style={{ minWidth: dark ? 230 : undefined }}>
        {options.map((o, i) => { const sel = String(o.value) === String(value);
          return <li key={String(o.value)} role="option" aria-selected={sel} onMouseEnter={() => setHi(i)} onClick={() => pick(o)}
            className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl px-4 py-2.5 text-[15px] transition ${i === hi ? (dark ? 'bg-gold/15 text-goldh' : 'bg-gold/15 text-bronze dark:text-goldh') : dark ? 'text-white/90' : 'text-navy dark:text-white'} ${sel ? 'font-semibold' : ''}`}>
            <span>{o.label}</span>{sel && <span className="text-gold"><Tick /></span>}</li>; })}
      </ul>}
    </div>
  );
}

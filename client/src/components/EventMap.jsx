import { useState } from 'react';
// Illustrated 3D-style venue map + clickable legend (tap a facility to highlight it on the map)
const S = 26, OX = 300, OY = 92;
const P = (x, y, z = 0) => [OX + (x - y) * S * 0.866, OY + (x + y) * S * 0.5 - z * S];
const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
const quad = (x, y, w, d, z = 0) => pts([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]);
// extruded box: top + the two faces that face the viewer
function Box({ x, y, w, d, h, z0 = 0, top, left, right }) {
  const z1 = z0 + h;
  return <g><polygon points={pts([P(x, y + d, z0), P(x + w, y + d, z0), P(x + w, y + d, z1), P(x, y + d, z1)])} fill={left} />
    <polygon points={pts([P(x + w, y, z0), P(x + w, y + d, z0), P(x + w, y + d, z1), P(x + w, y, z1)])} fill={right} />
    <polygon points={quad(x, y, w, d, z1)} fill={top} /></g>;
}
const Tree = ({ x, y, s = 1 }) => { const [px, py] = P(x, y), r = S * 0.42 * s; return <g><rect x={px - 1.5} y={py - S * 0.5 * s} width="3" height={S * 0.5 * s} fill="#7a5230" /><circle cx={px} cy={py - S * 0.85 * s} r={r} fill="#2f8f4e" /><circle cx={px - r * 0.3} cy={py - S * 0.95 * s} r={r * 0.55} fill="#47b06a" opacity=".8" /></g>; };
const Pin = ({ x, y, z, color, on, label }) => { const [px, py] = P(x, y, z); return (
  <g transform={`translate(${px} ${py})`}><g>{on && <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="1s" repeatCount="indefinite" />}
    <ellipse cx="0" cy="1" rx="6" ry="2.5" fill="#000" opacity=".25" />
    <path d="M0 0C-11-11-12-25 0-29 12-25 11-11 0 0Z" fill={color} stroke="#fff" strokeWidth="1.6" /><circle cx="0" cy="-19" r="4" fill="#fff" /></g>
    {on && <g><rect x="-34" y="-52" width="68" height="18" rx="9" fill="#0b1220" opacity=".92" /><text x="0" y="-39.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">{label}</text></g>}</g>); };
const ITEMS = [
  { k: 'stage', label: 'Stage', color: '#D4A373', icon: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' },
  { k: 'food', label: 'Food Stalls', color: '#F59E0B', icon: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8h4' },
  { k: 'restroom', label: 'Restrooms', color: '#8B5CF6', icon: 'M12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 22v-7H6l2-6h8l2 6h-2v7' },
  { k: 'parking', label: 'Parking', color: '#3B82F6', icon: null },
  { k: 'aid', label: 'First Aid', color: '#EF4444', icon: 'M12 5v14M5 12h14' },
  { k: 'exit', label: 'Exit', color: '#22C55E', icon: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9' }];
const Glyph = ({ it, size = 18 }) => it.icon ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={it.icon} /></svg> : <b style={{ fontSize: size }}>P</b>;
function Scene({ active }) {
  const dim = k => active && active !== k ? 0.3 : 1, on = k => active === k;
  const trees = [[1, 0.8, 1], [2.4, 1.2, .9], [0.8, 4, 1], [3, 3.4, .9], [1, 8.6, 1.1], [8.8, 4, 1], [9.2, 5.6, .9], [6.2, 3.2, .9], [6, 8.8, .9], [9, 0.6, 1]];
  return (
    <svg viewBox="0 0 600 382" className="h-full w-full" role="img" aria-label="Venue map">
      <defs><linearGradient id="vgr" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a8d99a" /><stop offset="1" stopColor="#86c47e" /></linearGradient></defs>
      {/* outside buildings */}
      <Box x={-2.6} y={1.2} w={1.8} h={2.2} d={1.8} top="#f4f1ec" left="#d9d5cf" right="#bdb8b0" /><Box x={-2.4} y={5} w={1.6} d={1.6} h={1.5} top="#e9eef5" left="#cbd5e1" right="#a9b6c8" />
      <Box x={11.2} y={0.6} w={1.7} d={1.7} h={2.6} top="#f4f1ec" left="#d9d5cf" right="#bdb8b0" /><Box x={11.4} y={4.8} w={1.5} d={1.8} h={1.6} top="#fdf0e3" left="#ead3b9" right="#cfb394" />
      {/* ground slab */}
      <polygon points={pts([P(0, 10, 0), P(10, 10, 0), P(10, 10, -0.5), P(0, 10, -0.5)])} fill="#b99a6b" /><polygon points={pts([P(10, 0, 0), P(10, 10, 0), P(10, 10, -0.5), P(10, 0, -0.5)])} fill="#9a7d52" />
      <polygon points={quad(0, 0, 10, 10)} fill="url(#vgr)" />
      {/* roads + plaza */}
      <polygon points={quad(4.4, 0, 1.2, 10)} fill="#d8dce3" /><polygon points={quad(0, 4.4, 10, 1.2)} fill="#d8dce3" /><polygon points={quad(3.9, 3.9, 2.2, 2.2)} fill="#efe3cc" />
      <polyline points={pts([P(5, 0), P(5, 10)])} stroke="#fff" strokeWidth="1.4" strokeDasharray="6 5" fill="none" /><polyline points={pts([P(0, 5), P(10, 5)])} stroke="#fff" strokeWidth="1.4" strokeDasharray="6 5" fill="none" />
      <ellipse cx={P(5, 5)[0]} cy={P(5, 5)[1]} rx="20" ry="10" fill="#c7d9ee" /><ellipse cx={P(5, 5)[0]} cy={P(5, 5)[1] - 1} rx="12" ry="6" fill="#9cc2e8" />
      {/* parking */}
      <g opacity={dim('parking')}><polygon points={quad(6.5, 6.3, 3, 3.2)} fill="#6b7280" />{[0, 1, 2, 3, 4].map(i => <polyline key={i} points={pts([P(6.8 + i * 0.5, 6.6), P(6.8 + i * 0.5, 7.9)])} stroke="#fff" strokeWidth="1.3" />)}{[0, 1, 2, 3, 4].map(i => <polyline key={'b' + i} points={pts([P(6.8 + i * 0.5, 8.2), P(6.8 + i * 0.5, 9.3)])} stroke="#fff" strokeWidth="1.3" />)}
        <Box x={7.2} y={7.1} w={.5} d={.3} h={.25} top="#ef4444" left="#b91c1c" right="#991b1b" /><Box x={8.2} y={8.6} w={.5} d={.3} h={.25} top="#3b82f6" left="#1d4ed8" right="#1e40af" /><Pin x={8} y={7.8} z={.4} color="#3B82F6" on={on('parking')} label="Parking" /></g>
      {/* first aid */}
      <g opacity={dim('aid')}><Box x={1.2} y={6.4} w={1.3} d={1.3} h={.7} top="#ffffff" left="#e5e7eb" right="#cbd5e1" /><polygon points={quad(1.55, 6.9, .6, .2, .7)} fill="#ef4444" /><polygon points={quad(1.75, 6.7, .2, .6, .7)} fill="#ef4444" /><Pin x={1.85} y={7.05} z={.8} color="#EF4444" on={on('aid')} label="First Aid" /></g>
      {/* restrooms */}
      <g opacity={dim('restroom')}><Box x={1.1} y={2.3} w={1.6} d={1.1} h={.8} top="#a5b4fc" left="#6366f1" right="#4f46e5" /><Pin x={1.9} y={2.85} z={.9} color="#8B5CF6" on={on('restroom')} label="Restrooms" /></g>
      {/* food stalls */}
      <g opacity={dim('food')}>{[[6.9, 1.1, '#fb923c'], [8.1, 1.1, '#facc15'], [6.9, 2.4, '#f87171'], [8.1, 2.4, '#fb923c']].map(([x, y, c], i) => <Box key={i} x={x} y={y} w={.9} d={.9} h={.55} top={c} left="#fde8c8" right="#e9c99c" />)}<Pin x={8} y={2} z={.7} color="#F59E0B" on={on('food')} label="Food Stalls" /></g>
      {/* stage */}
      <g opacity={dim('stage')}><Box x={3.9} y={.5} w={2.2} d={1.8} h={.4} top="#d6b48a" left="#b8946a" right="#9c7a52" /><Box x={4.1} y={.6} w={1.8} d={.25} h={1.7} z0={.4} top="#1f2937" left="#111827" right="#0b1220" /><Box x={4.1} y={1.1} w={.35} d={.35} h={.9} z0={.4} top="#e0453a" left="#c93a30" right="#a62d26" /><Box x={5.55} y={1.1} w={.35} d={.35} h={.9} z0={.4} top="#e0453a" left="#c93a30" right="#a62d26" />
        <polygon points={pts([P(4, 1.0, 1.3), P(6, 1.0, 1.3), P(6, 2.1, 1.3), P(4, 2.1, 1.3)])} fill="#e0453a" opacity=".92" /><Pin x={5} y={1.5} z={1.5} color="#D4A373" on={on('stage')} label="Stage" /></g>
      {/* exit gate */}
      <g opacity={dim('exit')}><Box x={4.2} y={9.4} w={.3} d={.3} h={1.2} top="#4ade80" left="#22c55e" right="#16a34a" /><Box x={5.5} y={9.4} w={.3} d={.3} h={1.2} top="#4ade80" left="#22c55e" right="#16a34a" /><Box x={4.2} y={9.4} w={1.6} d={.3} h={.3} z0={1.2} top="#86efac" left="#22c55e" right="#16a34a" /><Pin x={5} y={9.55} z={1.6} color="#22C55E" on={on('exit')} label="Exit" /></g>
      {trees.map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} />)}
    </svg>
  );
}
function Body({ event, large }) {
  const [active, setActive] = useState(null);
  return (
    <div className={`grid gap-5 ${large ? 'lg:grid-cols-[1fr_220px]' : 'sm:grid-cols-[1fr_170px]'}`}>
      <div className="overflow-hidden rounded-xl bg-[#e8f1e2] dark:bg-[#10202a]"><Scene active={active} /></div>
      <ul className="space-y-1.5 self-center">{ITEMS.map(it => (
        <li key={it.k}><button onClick={() => setActive(active === it.k ? null : it.k)} aria-pressed={active === it.k} className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-semibold transition ${active === it.k ? 'bg-gold/20 ring-1 ring-gold' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow" style={{ background: it.color }}><Glyph it={it} /></span>{it.label}</button></li>))}
        <li className="pl-2.5 pt-1 text-xs text-slate-500 dark:text-white/55">{active ? 'Tap again to show everything' : 'Tap a facility to find it on the map'}</li></ul>
    </div>
  );
}
export default function EventMap({ event }) {
  const [big, setBig] = useState(false);
  return (<>
    <div className="rounded-2xl bg-white p-5 shadow-soft dark:bg-[#111a2c] md:p-6">
      <div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="text-xl font-bold">Event Venue Map</h2><p className="text-sm text-slate-500 dark:text-white/60">{event.title}</p></div>
        <button onClick={() => setBig(true)} aria-label="Expand map" className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition hover:border-gold hover:text-bronze dark:border-white/15 dark:hover:text-gold"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg></button></div>
      <Body event={event} />
    </div>
    {big && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur" onClick={e => e.target === e.currentTarget && setBig(false)}>
      <div role="dialog" aria-label="Venue map" className="max-h-[92vh] w-full max-w-5xl overflow-auto rounded-3xl bg-white p-6 dark:bg-[#111a2c] md:p-8"><div className="mb-4 flex items-start justify-between"><div><h2 className="text-2xl font-bold">Event Venue Map</h2><p className="text-slate-500 dark:text-white/60">{event.title}</p></div><button onClick={() => setBig(false)} aria-label="Close map" className="text-3xl leading-none">×</button></div><Body event={event} large /></div></div>}
  </>);
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DIcon } from './dashIcons';
export const inr = n => '₹' + Math.round(n || 0).toLocaleString('en-IN');
export const compact = (n, money = false) => { const p = money ? '₹' : ''; n = Math.round(n || 0); if (n >= 1e7) return p + +(n / 1e7).toFixed(1) + 'Cr'; if (n >= 1e5) return p + +(n / 1e5).toFixed(1) + 'L'; if (n >= 1e3) return p + +(n / 1e3).toFixed(1) + 'K'; return p + n; };
const nice = max => { if (max <= 0) return 4; const p = Math.pow(10, Math.floor(Math.log10(max))), f = max / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 4 ? 4 : f <= 5 ? 5 : 10) * p; };
// summary card (peach tile with icon, big number and label)
export function Stat({ icon, value, label, to }) {
  const body = <><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f6dcb4] to-[#d4a373] text-[#3b2a14] shadow-[inset_0_1px_3px_rgba(255,255,255,.5)]"><DIcon k={icon} size={22} /></span>
    <span><b className="block text-2xl font-bold leading-tight text-navy dark:text-white md:text-3xl">{value}</b><span className="text-xs font-medium text-slate-600 dark:text-white/65 md:text-sm">{label}</span></span></>;
  const cls = 'flex items-center gap-4 rounded-2xl border border-[#f0dcc3] bg-[#fdf0df] p-5 shadow-soft transition duration-300 dark:border-gold/15 dark:bg-gold/10';
  return to ? <Link to={to} className={`${cls} hover:-translate-y-1 hover:border-gold`}>{body}</Link> : <div className={cls}>{body}</div>;
}
const Empty = () => <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-slate-500 dark:text-white/55">No activity in this period yet</p>;
// smooth area/line chart
export function LineChart({ data, color = '#5B6EF5', money = true, height = 260 }) {
  const W = 620, H = height, L = 50, R = 14, T = 14, B = 30, [hov, setHov] = useState(null);
  const max = Math.max(0, ...data.map(d => d.value)), top = nice(max), x = i => L + (data.length < 2 ? (W - L - R) / 2 : i * (W - L - R) / (data.length - 1)), y = v => T + (1 - v / top) * (H - T - B);
  const P = data.map((d, i) => [x(i), y(d.value)]);
  const line = P.map((p, i) => i ? `C${(P[i - 1][0] + p[0]) / 2},${P[i - 1][1]} ${(P[i - 1][0] + p[0]) / 2},${p[1]} ${p[0]},${p[1]}` : `M${p[0]},${p[1]}`).join(' ');
  const move = e => { const b = e.currentTarget.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * W; setHov(P.reduce((best, p, i) => Math.abs(p[0] - px) < Math.abs(P[best][0] - px) ? i : best, 0)); };
  return (
    <div className="relative"><svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Chart" onMouseMove={move} onMouseLeave={() => setHov(null)}>
      <defs><linearGradient id="lc" x1="0" y1="0" x2="0" y2="1"><stop stopColor={color} stopOpacity=".28" /><stop offset="1" stopColor={color} stopOpacity=".02" /></linearGradient></defs>
      {[0, 1, 2, 3, 4].map(i => { const v = top * i / 4; return <g key={i}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity=".1" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor" opacity=".55">{compact(v)}</text></g>; })}
      {data.map((d, i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".55">{d.label}</text>)}
      {data.length > 0 && <><path d={`${line} L${x(data.length - 1)},${H - B} L${x(0)},${H - B}Z`} fill="url(#lc)" /><path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />{P.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={hov === i ? 5 : 3} fill="#fff" stroke={color} strokeWidth="2" />)}</>}
      {hov !== null && <g><line x1={P[hov][0]} x2={P[hov][0]} y1={T} y2={H - B} stroke={color} strokeOpacity=".3" strokeDasharray="4 4" /><g transform={`translate(${Math.min(Math.max(P[hov][0], 70), W - 70)} ${Math.max(P[hov][1] - 44, 4)})`}><rect x="-60" width="120" height="34" rx="8" fill="#0b1220" /><text y="14" textAnchor="middle" fontSize="10" fill="#E7BE86">{data[hov].label}</text><text y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{money ? inr(data[hov].value) : data[hov].value}</text></g></g>}
    </svg>{max === 0 && <Empty />}</div>
  );
}
// grouped bars, e.g. { label, a, b } with a series legend
export function BarChart({ data, series, height = 260 }) {
  const W = 620, H = height, L = 40, R = 10, T = 30, B = 30, max = Math.max(0, ...data.flatMap(d => series.map(s => d[s.key]))), top = nice(max), gw = (W - L - R) / Math.max(1, data.length), bw = Math.min(18, gw / (series.length + 1)), y = v => T + (1 - v / top) * (H - T - B);
  return (
    <div className="relative"><svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Chart">
      <g>{series.map((s, i) => <g key={s.key} transform={`translate(${W - R - (series.length - i) * 110} 8)`}><circle cx="5" cy="5" r="5" fill={s.color} /><text x="15" y="9" fontSize="11" fill="currentColor" opacity=".7">{s.label}</text></g>)}</g>
      {[0, 1, 2, 3, 4].map(i => { const v = top * i / 4; return <g key={i}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity=".1" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor" opacity=".55">{compact(v)}</text></g>; })}
      {data.map((d, g) => <g key={g}><text x={L + g * gw + gw / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".55">{d.label}</text>
        {series.map((s, k) => { const h = (H - T - B) - (y(d[s.key]) - T), bx = L + g * gw + (gw - series.length * bw - (series.length - 1) * 3) / 2 + k * (bw + 3); return <rect key={s.key} x={bx} y={y(d[s.key])} width={bw} height={Math.max(h, 0)} rx="3" fill={s.color}><title>{`${d.label} · ${s.label}: ${d[s.key]}`}</title></rect>; })}</g>)}
    </svg>{max === 0 && <Empty />}</div>
  );
}
export const Panel = ({ title, right, children, className = '' }) => <div className={`rounded-2xl border border-black/5 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#111a2c] ${className}`}>{(title || right) && <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2>{right}</div>}{children}</div>;
export const PageTitle = ({ title, sub, right }) => <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold md:text-4xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{title}</h1>{sub && <p className="mt-1 text-slate-600 dark:text-white/70">{sub}</p>}</div>{right}</div>;

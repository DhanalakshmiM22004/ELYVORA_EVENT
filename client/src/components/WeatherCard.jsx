import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
const wx = c => c === 0 ? 'Clear Sky' : c <= 3 ? 'Partly Cloudy' : c <= 48 ? 'Foggy' : c <= 67 ? 'Rainy' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Thunderstorm';
const Icon = ({ code }) => (
  <svg width="54" height="54" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    {code <= 3 && <g stroke="#F5C26B" strokeWidth="3" strokeLinecap="round"><circle cx="24" cy="24" r="9" fill="#F5C26B" stroke="none" /><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l3.500 3.500M34 34l3.500 3.500M11 37l3.500-3.500M34 14l3.500-3.500" /></g>}
    {code > 0 && <path d="M20 52h28a10 10 0 0 0 1.500-19.900A14 14 0 0 0 22 34.500 9 9 0 0 0 20 52z" fill="#E8EEF7" />}
    {code >= 51 && <g stroke="#6FA8FF" strokeWidth="3" strokeLinecap="round"><path d="M26 56l-2 5M36 56l-2 5M46 56l-2 5" /></g>}
  </svg>
);
// Weather card (Open-Meteo forecast) with indoor alternatives when rain is expected at an outdoor event
export default function WeatherCard({ id }) {
  const [w, setW] = useState(null);
  useEffect(() => { api.get(`/events/${id}/weather`).then(r => setW(r.data)).catch(() => {}); }, [id]);
  if (!w) return null;
  const f = w.forecast;
  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft dark:bg-[#111a2c]">
      {!f ? <p className="text-sm text-slate-500 dark:text-white/60">Weather forecast appears here within 16 days of the event.</p> : <>
        <div className="flex items-center gap-4"><Icon code={f.code} /><div><p className="text-3xl font-bold leading-none">{Math.round(f.temp)}°C</p><p className="mt-1 text-sm text-slate-600 dark:text-white/70">{wx(f.code)}</p></div></div>
        <p className={`mt-3 text-xs ${w.outdoor && w.rainy ? 'font-semibold text-red-500' : 'text-slate-500 dark:text-white/60'}`}>{w.outdoor && w.rainy ? `Rain expected (${f.rainChance}%) at this outdoor event — see indoor alternatives below.` : `${f.rainChance}% chance of rain${w.outdoor ? '' : ' · indoor event'}`}</p></>}
      {w.alternatives?.length > 0 && <div className="mt-3 space-y-2">{w.alternatives.map(a => <Link key={a._id} to={`/events/${a._id}`} className="flex items-center gap-3 rounded-xl bg-black/5 p-2 text-sm dark:bg-white/5"><img src={a.image} alt={a.title} className="h-10 w-14 rounded-lg object-cover" />{a.title}</Link>)}</div>}
    </div>
  );
}

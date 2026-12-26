// Brand-styled notification icons (gold / green / red tinted circles) instead of emoji
const P = {
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  ticket: 'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2zM13 5v2M13 11v2M13 17v2',
  card: 'M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM1 10h22',
  check: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3',
  alert: 'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
  xcircle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM15 9l-6 6M9 9l6 6',
  pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2',
  rain: 'M16 13v8M8 13v8M12 15v8M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25',
  mega: 'M3 11l18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6',
  cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  undo: 'M1 4v6h6M3.51 15a9 9 0 1 0 2.13-9.36L1 10',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0' };
const MAP = { registration: ['user', 'gold'], booking: ['ticket', 'gold'], ticket: ['ticket', 'gold'], payment_success: ['card', 'green'], payment_failed: ['alert', 'red'], cancellation: ['xcircle', 'red'], event_update: ['pin', 'gold'],
  reminder: ['clock', 'gold'], weather: ['rain', 'blue'], announcement: ['mega', 'gold'], upcoming: ['cal', 'gold'], checkin: ['check', 'green'], refund: ['undo', 'green'] };
const TONE = { gold: 'bg-gold/15 text-gold ring-gold/30', green: 'bg-emerald-500/15 text-emerald-500 ring-emerald-500/30', red: 'bg-red-500/15 text-red-500 ring-red-500/30', blue: 'bg-sky-500/15 text-sky-500 ring-sky-500/30' };
export const kindOf = t => (MAP[t] || ['bell', 'gold']);
export default function NotifIcon({ type, size = 44 }) {
  const [p, tone] = kindOf(type);
  return <span style={{ width: size, height: size }} className={`flex shrink-0 items-center justify-center rounded-full ring-1 ${TONE[tone]}`}>
    <svg width={size * .45} height={size * .45} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={P[p]} /></svg></span>;
}
export const BellIcon = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={P.bell} /></svg>;

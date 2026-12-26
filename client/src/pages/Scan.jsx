import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import api from '../api';
import PageHero from '../components/PageHero';
import { BANNERS } from '../bannerImages';

const CARD = 'rounded-2xl border border-gold/25 bg-white p-5 shadow-[0_6px_22px_rgba(120,80,40,.10)] sm:p-7 dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none';
const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };

export default function Scan() {
  const [res, setRes] = useState(null), [code, setCode] = useState(''), [live, setLive] = useState(false), [err, setErr] = useState('');
  const busy = useRef(false), qr = useRef(null);
  const check = async c => {
    if (busy.current || !c) return; busy.current = true;
    try { setRes((await api.post('/bookings/checkin', { code: c })).data); } catch (x) { setRes(x.response?.data || { valid: false, message: 'Network error' }); }
    setTimeout(() => (busy.current = false), 2500);
  };
  const reader = () => (qr.current ||= new Html5Qrcode('reader'));
  const stop = async () => { try { if (qr.current?.isScanning) await qr.current.stop(); } catch { /* already stopped */ } setLive(false); };
  const start = async () => {
    setErr(''); setLive(true);
    try { await reader().start({ facingMode: 'environment' }, { fps: 10, qrbox: (w, h) => { const s = Math.floor(Math.min(w, h) * .7); return { width: s, height: s }; } }, check, () => {}); }
    catch { setLive(false); setErr('Could not open the camera. Allow camera access, or upload a picture of the QR code.'); }
  };
  const upload = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    setErr(''); await stop();
    try { check(await reader().scanFile(file, false)); } catch { setErr('No QR code found in that picture.'); }
  };
  useEffect(() => () => { if (qr.current?.isScanning) qr.current.stop().catch(() => {}); }, []);
  if (!localStorage.getItem('ely_token')) return <Navigate to="/login" />;
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Smart QR verification" title="Scan" accent="Tickets" text="Check guests in with the camera, a picture or the booking ID." images={BANNERS.scan} />
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 items-start gap-6 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-2">
        <div className={CARD}>
          <h2 className="text-xl font-semibold" style={SERIF}>Camera Scanner</h2>
          <div className="relative mt-4 aspect-square w-full overflow-hidden rounded-2xl border-2 border-dashed border-gold/50 bg-black/5 dark:bg-black/30">
            <div id="reader" className="h-full w-full [&_video]:!h-full [&_video]:!w-full [&_video]:object-cover [&_img]:mx-auto [&_img]:max-h-full" />
            {!live && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <svg aria-hidden="true" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#D4A373" strokeWidth="1.5" strokeLinecap="round"><path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM13 13h1M16 16v-3M13 16h1" /></svg>
              <p className="mt-3 px-6 text-sm text-slate-600 dark:text-slate-300">Point the camera at the ticket’s QR code</p></div>}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={live ? stop : start} className="btn flex-1">{live ? 'Stop camera' : 'Start camera'}</button>
            <label className="flex-1 cursor-pointer rounded-full border border-gold px-5 py-3 text-center text-sm font-semibold hover:bg-gold/15">Upload QR image<input type="file" accept="image/*" className="sr-only" onChange={upload} /></label>
          </div>
          {err && <p role="alert" className="mt-3 text-sm text-red-500">{err}</p>}
        </div>
        <div className="space-y-6">
          <form onSubmit={e => { e.preventDefault(); check(code.trim()); }} className={CARD}>
            <h2 className="text-xl font-semibold" style={SERIF}>Enter Booking ID</h2>
            <input className="inp mt-4" aria-label="Booking ID" placeholder="Booking ID (ELY-12345) or QR text" value={code} onChange={e => setCode(e.target.value)} />
            <button className="btn mt-3 w-full">Verify ticket</button>
          </form>
          <div className={`${CARD} text-center`} role="status">
            {!res ? <p className="py-6 text-sm text-slate-600 dark:text-slate-300">The result of each scan appears here.</p> : <>
              <p className={`text-2xl font-bold ${res.valid ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>{res.valid ? '✅ Entry allowed' : '⛔ Not valid'}</p>
              <p className="mt-2 text-sm font-medium">{res.message}</p>
              {res.valid && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{res.attendee} · {res.tickets || `${res.ticketType} × ${res.quantity}`}<br />{res.event}</p>}
            </>}
          </div>
        </div>
      </div>
    </div>
  );
}

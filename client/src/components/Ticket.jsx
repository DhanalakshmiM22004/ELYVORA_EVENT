import Logo from './Logo';
import { download, itemsText } from '../lib';
const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
export const eventDate = e => new Date(e.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
// half circles cut out of the left and right edges, like a paper ticket
const cut = 'radial-gradient(circle 9px at left center, transparent 98%, #000) left / 51% 34px repeat-y, radial-gradient(circle 9px at right center, transparent 98%, #000) right / 51% 34px repeat-y';

// Cream e-ticket. `b` is the booking, `e` the event.
export default function Ticket({ b, e }) {
  const off = b.status === 'cancelled', qty = b.items?.length ? b.items.reduce((n, i) => n + i.quantity, 0) : b.quantity;
  return (
    <div className={`bg-[#fbf3e6] px-7 py-6 text-left text-navy sm:px-9 ${off ? 'opacity-60' : ''}`} style={{ WebkitMask: cut, mask: cut }}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/10 pb-4">
        <span className="flex items-center gap-3"><span className="brightness-[.6] saturate-150"><Logo size={40} text={false} /></span><span><b className="block text-xl tracking-[.18em]" style={SERIF}>ELYVORA</b><span className="text-[11px] text-bronze">Crafting Extraordinary Experiences</span></span></span>
        <span className="text-right"><b className="block text-lg" style={SERIF}>E-TICKET</b><span className="text-xs font-semibold">Booking ID: {b.bookingId}</span></span>
      </div>
      <div className="flex flex-col gap-5 py-5 sm:flex-row">
        <div className="min-w-0 flex-1">
          <div className="flex gap-4"><img src={e.image} alt={e.title} className="h-24 w-24 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0"><h3 className="text-xl font-semibold leading-snug" style={SERIF}>{e.title}</h3><p className="mt-2 text-sm">{eventDate(e)} • {e.time}</p><p className="text-sm">{e.venue}, {e.city}</p></div></div>
          <dl className="mt-4 grid grid-cols-3 divide-x divide-black/10 border-t border-black/10 pt-4 text-sm">
            {[['Ticket Type', itemsText(b)], ['Quantity', qty], ['Amount', b.total ? '₹' + b.total.toLocaleString('en-IN') : 'Free']].map(([k, v]) => <div key={k} className="px-3 first:pl-0"><dt className="text-xs text-slate-600">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
        </div>
        <div className="flex shrink-0 flex-col items-center justify-center sm:border-l sm:border-black/10 sm:pl-5">
          {off ? <b className="text-red-600">Cancelled</b> : <>{b.qr && <img src={b.qr} alt="Entry QR code" className="h-32 w-32 rounded-lg bg-white p-1" />}<span className="mt-2 text-sm font-semibold">Scan at Entry</span></>}
        </div>
      </div>
      {!off && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
        <p className="text-lg italic text-bronze" style={SERIF}>See you at the event!</p>
        <button type="button" onClick={() => download(`/bookings/${b._id}/ticket.pdf`, `${b.bookingId}.pdf`)} className="rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink">⤓ Download Ticket</button>
      </div>}
    </div>
  );
}

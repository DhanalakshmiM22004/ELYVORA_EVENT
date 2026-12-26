import api from './api';
export const startAt = e => {
  const ymd = new Date(e.date).toISOString().slice(0, 10), m = /(\d+):(\d+)\s*(AM|PM)/i.exec(e.time || '');
  let h = m ? (+m[1]) % 12 : 0; if (m && m[3].toUpperCase() === 'PM') h += 12;
  return new Date(`${ymd}T${String(h).padStart(2, '0')}:${m ? m[2] : '00'}:00+05:30`);
};
const f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
export const gcal = e => { const s = startAt(e), en = new Date(+s + 3 * 36e5); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${f(s)}/${f(en)}&details=${encodeURIComponent('Booked on ELYVORA')}&location=${encodeURIComponent(e.venue + ', ' + e.city)}`; };
export const loadRzp = () => new Promise((ok, no) => { if (window.Razorpay) return ok(); const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = () => no(new Error('Could not load payment gateway')); document.body.appendChild(s); });
export const download = async (url, name) => { const { data } = await api.get(url, { responseType: 'blob' }); const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; a.click(); };
export const ago = d => { const m = Math.round((Date.now() - new Date(d)) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };

export const itemsText = b => b.items?.length ? b.items.map(i => `${i.ticketType} × ${i.quantity}`).join(', ') : `${b.ticketType} × ${b.quantity}`;

// rows: array of arrays (first row = headers)
export const downloadCSV = (name, rows) => {
  const esc = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click();
};

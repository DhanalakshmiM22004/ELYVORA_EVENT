// Shared category labels + icons (Home, Categories and Events pages)
export const CAT_ICON = {
  Music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  Corporate: 'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M10 13v2h4v-2',
  Arts: 'M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.2-1.6-.3-.9.2-1.9 1.3-1.9H17a4 4 0 0 0 4-4c0-5-4-10.5-9-10.5zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  Food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8h4',
  Sports: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8l3.5 2.5-1.3 4H9.8l-1.3-4zM12 8V2M15.5 10.5l5-1.5M14.2 14.5l3 4M9.8 14.5l-3 4M8.5 10.5l-5-1.5',
  Education: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 10v6',
  Wedding: 'M8 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM16 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM6.5 7 8 4l1.5 3L8 9z',
  Gaming: 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.5 7A3 3 0 0 0 4.2 19c.8 0 1.5-.4 2-1l1.8-2.2h8l1.8 2.2c.5.6 1.2 1 2 1a3 3 0 0 0 2.9-3.8l-1.5-7A4 4 0 0 0 17.3 5z',
  Wellness: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.85-5.36 5.08-6',
  Tech: 'M16 18l6-6-6-6M8 6l-6 6 6 6M14 4l-4 16',
  Comedy: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01',
  Fashion: 'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z' };
const LABEL = { Corporate: 'Business', Arts: 'Art & Culture', Food: 'Food & Drinks', Education: 'Workshops', Wedding: 'Weddings' };
export const catLabel = c => LABEL[c] || c;
export const CAT_ORDER = ['Music', 'Corporate', 'Arts', 'Food', 'Sports', 'Education', 'Wedding', 'Gaming', 'Wellness', 'Tech', 'Comedy', 'Fashion'];
export const byOrder = (a, b) => (CAT_ORDER.indexOf(a) + 99) % 99 - (CAT_ORDER.indexOf(b) + 99) % 99;
export const CatIcon = ({ name, size = 28, className = '' }) => <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={CAT_ICON[name] || CAT_ICON.Music} /></svg>;

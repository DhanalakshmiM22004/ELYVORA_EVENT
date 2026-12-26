import { Link } from 'react-router-dom';
import { BANNERS } from '../bannerImages';
import PageHero from '../components/PageHero';

const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
// order and wording of the cards on this page (the ids match services.js, so navbar/footer links still work)
const CARDS = [
  { id: 'event-discovery', name: 'Event Discovery', to: '/events', text: 'Search and explore events that match your interests.',
    icon: 'M7 2a1 1 0 0 1 2 0v1h6V2a1 1 0 0 1 2 0v1h2a2 2 0 0 1 2 2v3H3V5a2 2 0 0 1 2-2h2zM3 9h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm3 3v2h3v-2zm5 0v2h2v-2zm4 0v2h3v-2zm-9 5v2h3v-2zm5 0v2h2v-2z' },
  { id: 'online-booking', name: 'Online Booking & QR Tickets', to: '/events', text: 'Book tickets instantly and get QR codes for easy entry.',
    icon: 'M14.5 2.5l7 7-2 2a2.5 2.5 0 0 0-3.5 3.500l-6.500 6.500-7-7L9 8a2.500 2.500 0 0 0 3.500-3.500zM10 11l-1 1 3 3 1-1z' },
  { id: 'ai-planner', name: 'AI Event Planner', to: '/planner', text: 'Get personalized event recommendations.',
    icon: 'M11 2h2v3h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5zM9 8.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 15v2h8v-2zM1 10h2v5H1zm20 0h2v5h-2zM7 20h10v2H7z' },
  { id: 'corporate-private', name: 'Corporate & Private Events', to: '/contact', text: 'Plan professional and private events with ease.',
    icon: 'M7 3h10v18h-3v-4h-4v4H7zM3 9h3v12H3zm15 0h3v12h-3zM9 6v2h2V6zm4 0v2h2V6zm-4 4v2h2v-2zm4 0v2h2v-2z' },
  { id: 'photo-memories', name: 'Photo Memories', to: '/contact', text: 'Relive your favourite moments with our AI photo collection.',
    icon: 'M8 4h8l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2zm4 5a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm0 2a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z' },
  { id: 'organizer-tools', name: 'Organizer Tools', to: '/dashboard', text: 'Create, manage and track your events effortlessly.',
    icon: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 20c0-4 3-6.500 7-6.500s7 2.500 7 6.500zM5 7a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zm14 0a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM1 19c0-3 1.500-5 4.500-5-1.500 1.500-2.200 3-2.300 5zm22 0c0-3-1.500-5-4.500-5 1.500 1.500 2.200 3 2.300 5z' }];

export default function Services() {
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="What we do" title="Our" accent="Services" images={BANNERS.services}
        imageClass="bottom-0 h-full md:h-[calc(100%-6.5rem)] object-[28%_top] md:[mask-composite:intersect] md:[mask-image:linear-gradient(to_right,transparent,black_35%,black_80%,transparent),linear-gradient(to_bottom,transparent,black_18%)]"
        text="Explore our comprehensive services designed to make your events extraordinary." />
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-6 px-6 pb-16 pt-8 md:grid-cols-2 xl:grid-cols-3">
        {CARDS.map(s => (
          <Link key={s.id} id={s.id} to={s.to} className="group flex scroll-mt-32 items-center gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-[0_6px_22px_rgba(120,80,40,.10)] transition hover:border-gold/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none">
            <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fdebd3] to-[#f0cfa4] text-[#2a1608] shadow-inner">
              <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd"><path d={s.icon} /></svg></span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold leading-snug text-navy dark:text-white" style={SERIF}>{s.name}</span>
              <span className="mt-2 block text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{s.text}</span></span>
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fbe6cc] text-[#3a1f0a] transition group-hover:bg-gold">→</span>
          </Link>))}
      </div>
    </div>
  );
}

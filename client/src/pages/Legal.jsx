import { useLocation, Link } from 'react-router-dom';
import { BANNERS } from '../bannerImages';
import PageHero from '../components/PageHero';
const DOCS = {
  '/privacy': [['Privacy', 'Policy'], ['What we collect', 'Your name, email, phone number, bookings and payment status so we can issue tickets and send confirmations. Card and UPI details are handled by the payment gateway and are never stored by ELYVORA.'], ['How we use it', 'To process bookings, send e-tickets, reminders and event updates, prevent fraud, and improve the platform. We do not sell your personal data.'], ['Your choices', 'You can update your profile, unsubscribe from the newsletter at any time, and contact us to request a copy or deletion of your data.']],
  '/terms': [['Terms of', 'Service'], ['Bookings', 'Tickets are issued after successful payment. Each QR ticket is valid once. Resale of tickets above face value is not allowed.'], ['Cancellations & refunds', 'Refunds follow each event\'s cancellation policy shown on the event page. Booking fees are non-refundable unless the organizer cancels the event.'], ['Organizers', 'Organizers are responsible for the accuracy of their event details, safety at the venue and honouring valid tickets.']],
  '/cookies': [['Cookie', 'Policy'], ['Essential storage', 'We store a sign-in token and your theme choice in your browser so the site works as expected.'], ['Third-party services', 'Maps, payment and sign-in providers may set their own cookies when you use them.']] };
export default function Legal() {
  const { pathname } = useLocation(), [[title, accent], ...sections] = DOCS[pathname] || DOCS['/privacy'];
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Legal" title={title} accent={accent} text="How ELYVORA works with you and your information." images={BANNERS[pathname.slice(1)] || BANNERS.privacy} />
      <div className="mx-auto max-w-[1320px] px-6 pb-16 pt-8">
        <div className="grid gap-6 lg:grid-cols-3">{sections.map(([h, t]) => (
          <section key={h} className="rounded-2xl border border-gold/25 bg-white p-7 shadow-[0_6px_22px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none">
            <h2 className="text-xl font-semibold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{h}</h2>
            <span className="mt-3 block h-0.5 w-10 bg-gold/60" />
            <p className="mt-4 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{t}</p></section>))}</div>
        <p className="mt-8 text-sm text-slate-600 dark:text-slate-300">Sample text for development — replace with your own policy before launch. <Link to="/contact" className="text-bronze underline dark:text-gold">Contact us</Link> with questions.</p>
      </div>
    </div>
  );
}

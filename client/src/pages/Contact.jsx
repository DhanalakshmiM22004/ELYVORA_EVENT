import { useState } from 'react';
import api from '../api';
import { emailjsReady, sendWithEmailJS } from '../emailConfig';
import ContactArt from '../components/ContactArt';
import { BANNERS } from '../bannerImages';
import PageHero from '../components/PageHero';
import SelectMenu from '../components/SelectMenu';

const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
const SUBJECTS = [{ value: '', label: 'Select Subject' }, ...['General enquiry', 'Ticket booking', 'Corporate or private event', 'Organizer support', 'Photo memories'].map(x => ({ value: x, label: x }))];
const DETAILS = [
  { text: 'Chennai, Tamil Nadu, India', icon: 'M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z' },
  { text: 'elyvoraevent@gmail.com', href: 'mailto:elyvoraevent@gmail.com', icon: 'M2 6l10 7 10-7v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zm1-1h18l-9 6z' },
  { text: '+91 98765 43210', href: 'tel:+919876543210', icon: 'M6.500 2.500l3 5-2 2.500a14 14 0 0 0 6.500 6.500l2.500-2 5 3-2 4C10 22 2 14 2.500 4.500z' },
  { text: 'Mon – Sat, 9 AM – 7 PM', icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 3v6l5 3 1-1.700-4-2.300V7z' }];

export default function Contact() {
  const [sent, setSent] = useState(null), [busy, setBusy] = useState(false), [subject, setSubject] = useState(''), [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    if (!subject) return setError('Please select a subject.');
    setBusy(true); setError('');
    const form = Object.fromEntries(new FormData(e.target));
    try {
      if (emailjsReady()) {
        await sendWithEmailJS({ from_name: form.name, reply_to: form.email, subject, message: form.message });
        api.post('/contact', { ...form, subject, via: 'emailjs' }).catch(() => {});   // keep a copy in the database
        setSent({ message: 'Thank you — your message has been sent ✓' });
      } else setSent((await api.post('/contact', { ...form, subject })).data);
    } catch (x) {
      const why = x.response?.data?.message || (emailjsReady() ? `Could not send: ${x.message}` : 'Could not send your message. Please try again.');
      setError(import.meta.env.DEV && !emailjsReady() ? `${why} (Developer: add your EmailJS keys in client/src/emailConfig.js)` : why);
    }
    finally { setBusy(false); }
  };
  return (
    <div className="bg-cream dark:bg-navy">
      <PageHero eyebrow="Get in touch" title="Contact" accent="Us" images={BANNERS.contact}
        text="We’d love to hear from you. Let’s make your event journey better together." />
      <div className="mx-auto grid max-w-[1320px] items-start gap-8 px-6 pb-16 pt-8 md:grid-cols-2 lg:grid-cols-[1fr_1.1fr_1.6fr]">
        <ContactArt className="mx-auto hidden w-full max-w-[380px] self-center lg:block" />

        <div className="rounded-2xl border border-gold/25 bg-white p-7 shadow-[0_6px_24px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none">
          <h2 className="text-2xl font-semibold" style={SERIF}>Our Contact Details</h2>
          <span className="mt-3 block h-0.5 w-10 bg-gold/60" />
          <ul className="mt-6 space-y-5">{DETAILS.map(d => (
            <li key={d.text} className="flex items-center gap-4 text-base text-slate-800 dark:text-slate-100">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" className="shrink-0 text-[#9a5f24] dark:text-gold"><path d={d.icon} /></svg>
              {d.href ? <a href={d.href} className="break-all hover:text-bronze dark:hover:text-goldh">{d.text}</a> : <span>{d.text}</span>}</li>))}</ul>
        </div>

        <div className="md:col-span-2 lg:col-span-1">
          <h2 className="mb-4 text-2xl font-semibold" style={SERIF}>Send a Message</h2>
          {sent ? <div role="status" className="rounded-2xl bg-white p-10 text-center font-semibold text-bronze shadow-soft dark:bg-[#17223a] dark:text-gold">{sent.message}</div> :
            <form onSubmit={submit} className="space-y-3 rounded-2xl border border-gold/25 bg-white p-5 shadow-[0_6px_24px_rgba(120,80,40,.10)] dark:border-gold/35 dark:bg-[#17223a] dark:shadow-none [&_.inp]:border-black/20 [&_.inp]:text-base dark:[&_.inp]:border-white/25 dark:[&_.inp]:placeholder:text-slate-300">
              <input className="inp" name="name" aria-label="Your name" placeholder="Your Name" required />
              <input className="inp" name="email" type="email" aria-label="Email address" placeholder="Email Address" required />
              <SelectMenu variant="light" label="Subject" value={subject} options={SUBJECTS} onChange={v => { setSubject(v); setError(''); }} />
              {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
              <textarea className="inp" name="message" rows="3" aria-label="Your message" placeholder="Your Message..." required />
              <button disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-b from-[#ecb879] to-[#cf8d4c] py-3.5 text-sm font-semibold text-ink transition hover:brightness-105">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22 2L2 10l8 3 3 9z" /></svg>{busy ? 'Sending…' : 'Send Message'}</button>
            </form>}
        </div>
      </div>
    </div>
  );
}

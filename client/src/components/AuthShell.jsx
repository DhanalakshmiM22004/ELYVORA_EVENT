import { Link } from 'react-router-dom';
import Logo from './Logo';
import Toast from './Toast';
const SERIF = { fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" };
const photo = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80';
export const Field = ({ label, error, children }) => <label className="block"><span className="mb-1.5 block text-sm font-semibold">{label}</span>{children}{error && <span className="mt-1 block text-xs text-red-500">{error}</span>}</label>;
export const inputCls = e => `auth-inp w-full rounded-xl border bg-white px-4 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-gold dark:bg-[#111a2c] dark:text-white dark:placeholder:text-white/40 ${e ? 'border-red-400' : 'border-[#e6e1d8] dark:border-white/15'}`;
export const Eye = ({ on }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{on ? <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22" /> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>}</svg>;
export const GoldBtn = ({ busy, children }) => <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-[#e6b583] to-[#d4a373] py-3.5 text-sm font-bold text-ink shadow transition hover:brightness-110 disabled:opacity-60">{busy ? 'Please wait…' : children}</button>;
// Dark split layout: brand panel (photo or gold swooshes) + cream form panel
export default function AuthShell({ withPhoto, toast, children }) {
  return (
    <div className="bg-cream px-4 pb-12 pt-28 dark:bg-navy sm:pb-16 sm:pt-32" style={{ backgroundImage: 'radial-gradient(circle at 85% 0%, rgba(212,163,115,.18), transparent 45%), radial-gradient(circle at 0% 100%, rgba(212,163,115,.08), transparent 40%)' }}>
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-gold/25 shadow-[0_30px_80px_rgba(11,18,32,.28)] dark:shadow-[0_30px_80px_rgba(0,0,0,.6)] md:grid-cols-[1fr_1.15fr]">
        <div className="relative hidden min-h-[600px] overflow-hidden bg-[#0a1020] md:block" style={withPhoto ? { backgroundImage: `linear-gradient(rgba(8,13,22,.35),rgba(8,13,22,.9)),url(${photo})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
          {!withPhoto && <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" fill="none"><defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#E7BE86" stopOpacity=".9" /><stop offset="1" stopColor="#A56F28" stopOpacity=".15" /></linearGradient></defs>
            {[0, 18, 36, 54].map(o => <path key={o} d={`M-20 ${470 - o} C120 ${380 - o} 230 ${520 - o} 430 ${300 - o}`} stroke="url(#sw)" strokeWidth="1.4" opacity={.8 - o / 100} />)}
            {[0, 20, 40].map(o => <path key={'b' + o} d={`M420 ${60 + o} C300 ${150 + o} 330 ${300 + o} 180 ${380 + o}`} stroke="url(#sw)" strokeWidth="1.2" opacity={.5 - o / 120} />)}
            {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 151) % 600} r={(i % 3) * .5 + .6} fill="#E7BE86" opacity=".5" />)}</svg>}
          <div className={`absolute inset-x-0 flex flex-col items-center px-8 text-center ${withPhoto ? 'bottom-12' : 'top-1/2 -translate-y-1/2'}`}>
            <Link to="/"><Logo size={withPhoto ? 84 : 96} text={false} /></Link>
            <span className="mt-4 text-[32px] font-medium tracking-[.22em] text-white" style={SERIF}>ELYVORA</span>
            <span className="mt-2 text-xs font-light leading-snug text-[#d5d9e2]">Crafting Extraordinary<br />Experiences</span>
          </div>
        </div>
        <div className="bg-[#F8F6F2] p-7 text-navy dark:bg-[#0d1424] dark:text-white sm:p-12">
          <div className="-mx-7 -mt-7 mb-7 flex justify-center bg-ink p-5 sm:-mx-12 sm:-mt-12 sm:mb-8 md:hidden"><Logo /></div>
          {children}
        </div>
      </div>
      {toast && <Toast msg={toast} />}
    </div>
  );
}

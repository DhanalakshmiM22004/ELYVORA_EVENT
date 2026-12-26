import { Link } from 'react-router-dom';
const SERIF = { fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" };
const Spark = ({ x, y, s = 10, c = '#E7BE86', d = 0 }) => <path className="twinkle" style={{ animationDelay: `${d}s` }} d={`M${x} ${y - s}l${s * .28} ${s * .72} ${s * .72} ${s * .28}-${s * .72} ${s * .28}-${s * .28} ${s * .72}-${s * .28}-${s * .72}-${s * .72}-${s * .28} ${s * .72}-${s * .28}z`} fill={c} />;
// deterministic tiny stars
const DOTS = Array.from({ length: 60 }, (_, i) => [(i * 137.5) % 1000, (i * 71.3) % 560, (i % 4) * .4 + .6, (i % 7) * .35]);
function Astronaut() {
  return (
    <svg viewBox="0 0 560 440" className="h-full w-full" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="moon" cx=".35" cy=".2" r=".9"><stop stopColor="#b9b6c8" /><stop offset=".55" stopColor="#7d7a92" /><stop offset="1" stopColor="#3f3e52" /></radialGradient>
        <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#cfd3e0" /></linearGradient>
        <linearGradient id="visor" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#233a6b" /><stop offset=".6" stopColor="#0c1530" /><stop offset="1" stopColor="#060a18" /></linearGradient>
        <linearGradient id="comet" x1="1" y1="0" x2="0" y2="1"><stop stopColor="#FBE3B8" /><stop offset=".4" stopColor="#D4A373" stopOpacity=".8" /><stop offset="1" stopColor="#D4A373" stopOpacity="0" /></linearGradient>
      </defs>
      {/* comet */}
      <path d="M520 30 L350 150" stroke="url(#comet)" strokeWidth="5" strokeLinecap="round" /><path d="M520 30 L330 170" stroke="url(#comet)" strokeWidth="1.5" strokeLinecap="round" opacity=".6" /><circle cx="520" cy="30" r="6" fill="#FBE3B8" /><circle cx="520" cy="30" r="14" fill="#E7BE86" opacity=".25" />
      <Spark x={110} y={70} s={12} d={0} /><Spark x={60} y={200} s={8} c="#fff" d={.8} /><Spark x={300} y={40} s={9} d={1.4} /><Spark x={470} y={150} s={7} c="#fff" d={.4} /><Spark x={250} y={170} s={6} c="#fff" d={1.9} />
      {/* moon */}
      <ellipse cx="400" cy="560" rx="470" ry="330" fill="url(#moon)" />
      <ellipse cx="400" cy="560" rx="470" ry="330" stroke="#d9d6ea" strokeOpacity=".35" strokeWidth="3" />
      {[[520, 340, 38, 13], [310, 372, 30, 10], [440, 410, 26, 9], [140, 420, 22, 8], [600, 395, 34, 11]].map(([x, y, rx, ry], i) => <g key={i}><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#4a4960" opacity=".55" /><ellipse cx={x} cy={y - 2} rx={rx - 4} ry={ry - 3} fill="#8a87a0" opacity=".45" /></g>)}
      {/* astronaut (sitting) */}
      <g className="float" style={{ transformOrigin: '330px 300px' }}>
        <rect x="236" y="196" width="52" height="86" rx="18" fill="#aeb4c6" /> {/* backpack */}
        <path d="M262 288c-34 6-70 14-92 40 22 22 70 8 112-10z" fill="url(#suit)" /><ellipse cx="170" cy="330" rx="26" ry="13" fill="#d7dbe8" /><rect x="146" y="338" width="46" height="9" rx="4" fill="#D4A373" /> {/* back leg + boot */}
        <rect x="262" y="198" width="104" height="112" rx="42" fill="url(#suit)" /> {/* torso */}
        <rect x="296" y="232" width="34" height="26" rx="6" fill="#2b6ff2" /><path d="M306 246h14M313 239v14" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <rect x="262" y="262" width="104" height="9" fill="#D4A373" opacity=".9" />
        <path d="M340 298c40 6 78 6 96 30-24 16-70 10-108-14z" fill="url(#suit)" /><ellipse cx="438" cy="330" rx="27" ry="14" fill="#d7dbe8" /><rect x="416" y="338" width="48" height="9" rx="4" fill="#D4A373" /> {/* front leg + boot */}
        <path d="M364 220c36 4 54 28 52 64l-26 4c4-24-6-34-30-38z" fill="url(#suit)" /><circle cx="392" cy="290" r="13" fill="#d7dbe8" /> {/* arm on knee */}
        <path d="M268 226c-28 10-40 40-34 66l24 2c-6-22 2-34 20-44z" fill="url(#suit)" /><circle cx="248" cy="296" r="12" fill="#d7dbe8" />
        <circle cx="314" cy="148" r="64" fill="url(#suit)" /><circle cx="314" cy="148" r="64" stroke="#e8ebf4" strokeWidth="3" />
        <rect x="270" y="118" width="94" height="62" rx="28" fill="url(#visor)" /><ellipse cx="300" cy="134" rx="16" ry="8" fill="#fff" opacity=".35" transform="rotate(-18 300 134)" /><ellipse cx="344" cy="160" rx="8" ry="4" fill="#5b8cff" opacity=".5" />
        <rect x="294" y="204" width="40" height="10" rx="5" fill="#D4A373" opacity=".9" />
      </g>
      {/* tiny floating stars on moon horizon */}
      <Spark x={92} y={330} s={7} d={.6} /><Spark x={520} y={250} s={9} d={1.1} />
    </svg>
  );
}
// 404 page. `offset` cancels the page padding the layout adds, so the dark sky starts under the floating navbar.
export default function NotFound({ message = "The page you are looking for doesn't exist.", offset = true }) {
  return (
    <section className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden lg:flex-row bg-[#070b14] px-5 pb-20 pt-36 text-white sm:px-8 lg:px-10 ${offset ? '-mt-28' : ''}`} style={{ backgroundImage: 'radial-gradient(circle at 75% 65%, rgba(212,163,115,.16), transparent 45%), radial-gradient(circle at 15% 10%, rgba(124,92,255,.14), transparent 40%)' }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{DOTS.map(([x, y, r, d], i) => <circle key={i} className="twinkle" style={{ animationDelay: `${d}s` }} cx={x} cy={y} r={r} fill="#fff" opacity=".55" />)}</svg>
      <div className="pointer-events-none relative order-2 mt-6 aspect-[14/11] w-full max-w-[520px] overflow-hidden rounded-3xl lg:absolute lg:-bottom-6 lg:right-6 lg:mt-0 lg:h-[520px] lg:w-[50%] lg:max-w-[700px] lg:rounded-none xl:right-16"><Astronaut /></div>
      <div className="relative order-1 mx-auto w-full max-w-[1500px]">
        <div className="mx-auto max-w-xl text-center lg:ml-[6%] lg:max-w-[42%] lg:text-left xl:ml-[12%]">
          <h1 className="bg-gradient-to-b from-[#f7dfb7] via-[#dcae75] to-[#a56f28] bg-clip-text text-[5.5rem] font-bold leading-none text-transparent drop-shadow-[0_0_30px_rgba(212,163,115,.35)] sm:text-[9rem] md:text-[10.5rem]" style={SERIF}>404</h1>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Page Not Found</h2>
          <p className="mt-3 text-lg text-white/75">{message}</p>
          <Link to="/" className="mt-9 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#eebf8c] to-[#c9945a] px-9 py-4 text-base font-bold text-ink shadow-[0_10px_34px_rgba(212,163,115,.4)] transition hover:-translate-y-0.5 hover:brightness-110">Go Back Home <span>→</span></Link>
        </div>
      </div>
    </section>
  );
}

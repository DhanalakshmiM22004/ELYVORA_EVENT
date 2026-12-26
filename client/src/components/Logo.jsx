import { useEffect } from 'react';
// ELYVORA mark: a gold quatrefoil of four petal loops around a jewel centre + serif wordmark
export default function Logo({ size = 46, text = true, className = '', goldTag = false }) {
  useEffect(() => {
    if (!text || document.getElementById('ely-serif')) return;
    const l = document.createElement('link'); l.id = 'ely-serif'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&display=swap'; document.head.appendChild(l);
  }, [text]);
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="ELYVORA logo">
        <defs><linearGradient id="elg" x1="4" y1="0" x2="44" y2="48"><stop stopColor="#F5D9AE" /><stop offset=".55" stopColor="#D9A96C" /><stop offset="1" stopColor="#A56F28" /></linearGradient></defs>
        <g stroke="url(#elg)" strokeLinecap="round" strokeLinejoin="round">
          {[0, 90, 180, 270].map(a => <g key={a} transform={`rotate(${a} 24 24)`}><path d="M24 24C14.5 21 12.5 9.5 24 2.5c11.5 7 9.5 18.500 0 21.500Z" strokeWidth="1.7" /><path d="M24 18.500c-3.800-1.800-3.800-7 0-9.500 3.800 2.500 3.800 7.700 0 9.500Z" strokeWidth="1.2" /><path d="M24 24c-6.500 0-11-3.800-11.500-9" strokeWidth="1.1" opacity=".75" /></g>)}
          <circle cx="24" cy="24" r="3" strokeWidth="1.4" />
        </g>
        {[[9, 9], [39, 9], [9, 39], [39, 39]].map(([x, y]) => <circle key={x + '' + y} cx={x} cy={y} r="1.7" fill="#E7BE86" />)}<circle cx="24" cy="24" r="1.2" fill="#F5D9AE" />
      </svg>
      {text && <span className="flex flex-col leading-none">
        <span className="text-[24px] font-medium tracking-[.14em] text-white" style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }}>ELYVORA</span>
        <span className={`mt-1.5 hidden text-[11.5px] font-normal leading-[1.25] ${goldTag ? 'text-gold' : 'text-white/90'} sm:block`}>Crafting Extraordinary<br />Experiences</span>
      </span>}
    </span>
  );
}

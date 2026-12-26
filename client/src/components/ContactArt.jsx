// Map, pin, calendar and envelope drawn as vectors, so they stay sharp at any size in light and dark mode
export default function ContactArt({ className = '' }) {
  return (
    <svg viewBox="0 0 360 300" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="caGold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd9a0" /><stop offset=".55" stopColor="#e2a35c" /><stop offset="1" stopColor="#b97732" /></linearGradient>
        <linearGradient id="caDark" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3a3438" /><stop offset="1" stopColor="#1b191f" /></linearGradient>
        <linearGradient id="caPaper" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fffaf2" /><stop offset="1" stopColor="#f3dfc2" /></linearGradient>
        <radialGradient id="caGlow"><stop stopColor="#e2a35c" stopOpacity=".3" /><stop offset="1" stopColor="#e2a35c" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="172" cy="140" r="140" fill="url(#caGlow)" />
      <circle cx="172" cy="140" r="122" stroke="#d4a373" strokeOpacity=".35" />
      <circle cx="172" cy="140" r="100" stroke="#d4a373" strokeOpacity=".2" />
      <ellipse cx="180" cy="266" rx="150" ry="10" fill="#000" opacity=".14" />
      {/* folded map */}
      <g stroke="url(#caGold)" strokeWidth="4" strokeLinejoin="round">
        <path d="M26 252L68 182L124 196L90 266Z" fill="url(#caDark)" />
        <path d="M90 266L124 196L196 176L172 244Z" fill="#2a262c" />
        <path d="M172 244L196 176L264 194L250 262Z" fill="url(#caDark)" />
      </g>
      <path d="M45 240L96 222L112 196M96 222L104 248M108 232L148 216L182 222L226 206L252 212M148 216L152 190M182 222L190 246" stroke="#d99a52" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* location pin */}
      <path fill="url(#caGold)" stroke="#f6cd95" strokeWidth="2" fillRule="evenodd" d="M148 44C110 44 82 73 82 109C82 154 148 222 148 222S214 154 214 109C214 73 186 44 148 44ZM148 81a29 29 0 1 1 0 58a29 29 0 1 1 0-58Z" />
      <circle cx="148" cy="110" r="29" stroke="#a9662a" strokeWidth="4" />
      {/* calendar */}
      <rect x="224" y="128" width="96" height="104" rx="10" fill="url(#caPaper)" stroke="#d99a52" strokeWidth="3" />
      <path d="M224 138a10 10 0 0 1 10-10h76a10 10 0 0 1 10 10v22h-96Z" fill="url(#caDark)" />
      {[246, 298].map(x => <rect key={x} x={x - 4} y="116" width="8" height="26" rx="4" fill="url(#caGold)" />)}
      {[172, 193].flatMap(y => [238, 264, 290].map(x => <rect key={`${x}-${y}`} x={x} y={y} width="16" height="13" rx="3.5" fill="url(#caGold)" />))}
      {/* envelope */}
      <rect x="220" y="208" width="116" height="62" rx="8" fill="#f2c48b" stroke="#c98d4b" strokeWidth="2.5" />
      <path d="M222 268L266 236M334 268L290 236" stroke="#c98d4b" strokeWidth="2.5" />
      <path d="M222 211L272 248q6 4 12 0L334 211" fill="#f8d3a2" stroke="#b97732" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

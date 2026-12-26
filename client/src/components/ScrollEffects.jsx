import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './scroll.css';
// Elements that fade/slide in as they scroll into view (works on every page, including content that loads later)
const SEL = 'main h1, main h1 + p, main h1 + div, main h2, main .label, main .grid > *, main .card, main article, main aside, main form, main table, main img.rounded-3xl, main section[class*="rounded"], main .rounded-3xl > img, main .wx > *, main .space-y-3 > *, main .space-y-4 > *, main .space-y-5 > *, main .space-y-8 > *, footer .grid > *';
export default function ScrollEffects() {
  const { pathname, hash } = useLocation(), [p, setP] = useState(0), [top, setTop] = useState(false);
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    const scan = () => document.querySelectorAll(SEL).forEach(el => {
      if (el.dataset.rv || el.closest('.fixed, header')) return;
      el.dataset.rv = 1; el.dataset.fx = el.matches('aside') ? 'right' : el.matches('img, section') ? 'zoom' : el.matches('h1, h2, .label') ? 'fade' : 'up'; const i = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms'); el.classList.add('reveal'); io.observe(el);
    });
    scan(); const mo = new MutationObserver(scan); mo.observe(document.getElementById('root'), { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
  useEffect(() => {
    let timer, width = innerWidth;
    const onResize = () => {
      if (innerWidth === width) return;            // phone address bar showing/hiding only changes the height
      width = innerWidth;
      const root = document.documentElement;
      root.classList.add('resizing');
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
      clearTimeout(timer); timer = setTimeout(() => root.classList.remove('resizing'), 250);
    };
    addEventListener('resize', onResize);
    return () => { clearTimeout(timer); removeEventListener('resize', onResize); };
  }, []);
  useEffect(() => {
    const f = () => { const h = document.documentElement; setP(h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)); setTop(h.scrollTop > 600); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [pathname]);
  return (<>
    <div className="fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-gradient-to-r from-gold to-goldh" style={{ transform: `scaleX(${p})` }} />
    {top && <button onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="fixed bottom-6 right-6 z-[60] h-12 w-12 rounded-full bg-gold text-xl font-bold text-ink shadow-soft transition hover:-translate-y-1 hover:bg-goldh">↑</button>}
  </>);
}

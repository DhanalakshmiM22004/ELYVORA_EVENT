import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProviders, preload, googleToken } from '../social';
const G = <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3A12 12 0 1 1 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7A20 20 0 0 0 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>;
// Continue with Google (needs GOOGLE_CLIENT_ID in server/.env — see SOCIAL-LOGIN-SETUP.md)
export default function SocialButtons({ onError, divider }) {
  const { authenticate } = useAuth(), nav = useNavigate(), [busy, setBusy] = useState(''), [prov, setProv] = useState(null);
  const dev = !!import.meta.env?.DEV;
  useEffect(() => { getProviders().then(p => { setProv(p); preload(p); }); }, []);
  const run = (name, key, env, getToken) => async () => {
    let p = prov || await getProviders(true);
    if (!p[key]) { p = await getProviders(true); setProv(p); preload(p); }       // re-check: maybe the .env was just saved
    const id = p[key];
    if (!id) {
      const hint = !p.reachable ? 'Cannot reach the server — is it running?' : !p.envFound ? 'No .env file found in the server folder — create server/.env.' : `Add ${env}=... to server/.env and save the file (no restart needed). Easy way: run "npm run social" in the server folder.`;
      return onError(`${name} sign-in isn't enabled on this site yet. Please sign in with your email and password.${dev ? ` (Developer: ${hint} See SOCIAL-LOGIN-SETUP.md)` : ''}`);
    }
    setBusy(name);
    try { await authenticate(key, { accessToken: await getToken(id) }); nav('/'); }
    catch (x) { onError(x.response?.data?.message || x.message || `${name} sign-in failed`); } finally { setBusy(''); }
  };
  const cls = 'flex w-full items-center justify-center gap-3 rounded-full border border-[#e6e1d8] bg-white py-3 text-sm font-semibold text-navy shadow-sm transition hover:-translate-y-0.5 hover:border-gold disabled:opacity-60 dark:border-white/15 dark:bg-[#111a2c] dark:text-white dark:hover:border-gold';
  const show = k => dev || !!prov?.[k];          // on the live site only show providers that are configured
  if (!show('google')) return null;
  return (
    <>
      {divider && <div className="my-5 flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-white/60"><span className="h-px flex-1 bg-[#e6e1d8] dark:bg-white/15" />OR<span className="h-px flex-1 bg-[#e6e1d8] dark:bg-white/15" /></div>}
      <div className="space-y-3">
        {show('google') && <button type="button" disabled={!!busy} onClick={run('Google', 'google', 'GOOGLE_CLIENT_ID', googleToken)} className={cls}>{G}{busy === 'Google' ? 'Connecting…' : 'Continue with Google'}</button>}
      </div>
    </>
  );
}

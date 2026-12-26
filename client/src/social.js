// Google sign-in helpers. The Client ID comes from the server (GOOGLE_CLIENT_ID in server/.env).
import api from './api';
const env = import.meta.env || {};
let cache;
export const getProviders = (force = false) => { if (force) cache = null; return cache ||= api.get('/auth/providers')
  .then(r => ({ google: r.data.google || env.VITE_GOOGLE_CLIENT_ID || '', envFound: r.data.envFound !== false, reachable: true }))
  .catch(() => { cache = null; return { google: env.VITE_GOOGLE_CLIENT_ID || '', envFound: true, reachable: false }; }); };
const loaded = {};
const load = src => loaded[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('Could not load the sign-in service. Check your internet connection.')); }; document.head.appendChild(s); });
export const preload = p => { if (p.google) load('https://accounts.google.com/gsi/client').catch(() => {}); };
export const googleToken = async id => {
  await load('https://accounts.google.com/gsi/client');
  return new Promise((ok, no) => window.google.accounts.oauth2.initTokenClient({ client_id: id, scope: 'openid email profile',
    callback: r => r.access_token ? ok(r.access_token) : no(new Error(r.error_description || 'Google sign-in was cancelled.')), error_callback: e => no(new Error(e?.type === 'popup_failed_to_open' ? 'Your browser blocked the Google pop-up. Allow pop-ups for this site and try again.' : 'Google sign-in was cancelled.')) }).requestAccessToken());
};

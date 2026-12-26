import { useEffect, useState } from 'react';
import api from '../api';
// Shows a clear red bar when the API is down or the database is empty, instead of a silently blank page.
export default function ServerStatus() {
  const [s, setS] = useState(false);
  useEffect(() => {
    const ping = () => api.get('/health', { timeout: 6000 }).then(r => setS(r.data.events === 0 ? 'empty' : false)).catch(() => setS('down'));
    ping(); const t = setInterval(ping, 15000); return () => clearInterval(t);
  }, []);
  if (!s) return null;
  return <div className="bg-red-600 px-4 py-2 text-center text-sm text-white">{s === 'down' ? `Cannot reach the ELYVORA server (${api.defaults.baseURL}). Start it with "cd server && npm run dev" and read the terminal for the error.` : 'The server is running but the database has no events. Run "cd server && npm run seed".'}</div>;
}

import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  useEffect(() => { localStorage.getItem('ely_token') && api.get('/auth/me').then(r => setUser(r.data)).catch(() => localStorage.removeItem('ely_token')); }, []);
  // mode: 'login' | 'register' | 'google' | 'facebook' | 'reset'
  const authenticate = async (mode, body) => { const { data } = await api.post(`/auth/${mode}`, body); localStorage.setItem('ely_token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('ely_token'); setUser(null); };
  const toggleSave = async id => { const { data } = await api.post(`/auth/save/${id}`); setUser(u => ({ ...u, saved: data })); };
  return <Ctx.Provider value={{ user, authenticate, logout, toggleSave }}>{children}</Ctx.Provider>;
}

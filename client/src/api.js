import axios from 'axios';
// Uses VITE_API if set (e.g. a dev-tunnel URL for port 5000), otherwise same host on port 5000
const api = axios.create({ baseURL: import.meta.env.VITE_API || (import.meta.env.PROD ? '/api' : `${location.protocol}//${location.hostname}:5000/api`) });
api.interceptors.request.use(c => { const t = localStorage.getItem('ely_token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
export default api;

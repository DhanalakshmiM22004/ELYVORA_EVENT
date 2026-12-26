import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';
// If a photo fails to load, show an on-brand placeholder with its name (never a random, mismatched photo)
const esc = s => String(s).replace(/[&<>"']/g, '');
window.addEventListener('error', e => {
  const t = e.target;
  if (t?.tagName === 'IMG' && !t.dataset.fb) {
    t.dataset.fb = 1;
    t.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='900' height='600'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#0B1220'/><stop offset='1' stop-color='#4a3216'/></linearGradient></defs><rect width='900' height='600' fill='url(#g)'/><text x='450' y='320' font-family='Poppins,sans-serif' font-size='46' font-weight='700' fill='#D4A373' text-anchor='middle'>${esc(t.alt || 'ELYVORA')}</text></svg>`);
  }
}, true);
ReactDOM.createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>);

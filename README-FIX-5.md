# Patch 5 — local images (no internet, no key)
1. Copy the whole client/public/images folder into your project's client/public/ (merge).
2. Copy server/useLocalImages.js into your project's server/ folder.
3. cd server && node useLocalImages.js
4. Hard refresh (Ctrl+Shift+R).  (Restart `npm run dev` in client if images don't appear.)

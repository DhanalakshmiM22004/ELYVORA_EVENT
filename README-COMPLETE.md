# ELYVORA — complete update v13 (replaces ALL earlier patches)
1. Stop both servers (Ctrl+C).
2. Copy `server/*` over your `server/` folder and `client/*` over your `client/` folder (overwrite). Your .env, seed.js, middleware.js and own pages stay.
3. cd server && npm install && npm run dev   (expect "ELYVORA API running on 5000")
4. cd client && npm install && npm run dev, then hard refresh (Ctrl+Shift+R).
New in v13: redesigned Event Categories, Browse Events (filters, tabs, pagination) and Event Details (several ticket types in one booking) pages.
Social login: see SOCIAL-LOGIN-SETUP.md.

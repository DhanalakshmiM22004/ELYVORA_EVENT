# ELYVORA fix patch
Copy these 4 files over your project (same paths), then:
1. Stop the server, run `cd server && npm run dev` — it now auto-seeds if the DB is empty.
2. Open http://localhost:5000/api/health — you should see {"events":19,"users":3}.
3. Hard-refresh the site (Ctrl+Shift+R). Login: admin@elyvora.com / elyvora123
If you open the site through a dev tunnel, also create client/.env with:
VITE_API=https://<your-tunnel-for-port-5000>/api   (and make that port Public)

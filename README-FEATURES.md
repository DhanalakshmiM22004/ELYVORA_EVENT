# ELYVORA — feature patch
1. Copy the `server/` and `client/src/` folders over your project (same paths; replaces models.js, server.js, routes/auth|events|bookings.js, App.jsx, Navbar, EventDetails, Bookings, Planner).
2. Install new packages:
   cd server && npm i nodemailer node-cron pdfkit
   cd ../client && npm i html5-qrcode
3. Optional keys: see server/.env.features.example
4. Restart both servers. Hard refresh.
